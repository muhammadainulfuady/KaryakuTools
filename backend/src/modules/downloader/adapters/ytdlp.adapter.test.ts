import { EventEmitter } from 'node:events';
import { PassThrough } from 'node:stream';
import type { ChildProcess, spawn } from 'node:child_process';
import { describe, expect, it, vi } from 'vitest';
import { createTempSweeper } from './tempSweeper.js';
import { createYtDlpAdapter } from './ytdlp.adapter.js';

function createFakeChildProcess(): ChildProcess & {
  stdin: PassThrough;
  stdout: PassThrough;
  stderr: PassThrough;
} {
  const emitter = new EventEmitter() as ChildProcess & {
    stdin: PassThrough;
    stdout: PassThrough;
    stderr: PassThrough;
  };
  emitter.stdin = new PassThrough();
  emitter.stdout = new PassThrough();
  emitter.stderr = new PassThrough();
  (emitter as { killed: boolean }).killed = false;
  emitter.kill = vi.fn(() => {
    (emitter as { killed: boolean }).killed = true;
    return true;
  }) as unknown as ChildProcess['kill'];
  return emitter;
}

describe('ytdlp.adapter', () => {
  it('memanggil spawn dengan shell:false dan pemisah -- sebelum URL', async () => {
    const fakeChild = createFakeChildProcess();
    const spawnSpy = vi.fn(() => {
      queueMicrotask(() => {
        fakeChild.stdout.end(
          JSON.stringify({
            title: 'Demo Video',
            uploader: 'Tester',
            duration: 42,
            thumbnail: 'https://i.ytimg.com/vi/abc/hqdefault.jpg',
            is_live: false,
            formats: [
              {
                format_id: '18',
                ext: 'mp4',
                vcodec: 'avc1',
                acodec: 'mp4a',
                height: 360,
                width: 640,
                filesize: 123456,
              },
            ],
          }),
        );
        fakeChild.emit('close', 0);
      });
      return fakeChild;
    });

    const adapter = createYtDlpAdapter({
      ytDlpBin: 'yt-dlp',
      ffmpegBin: 'ffmpeg',
      tempSweeper: createTempSweeper(),
      spawnFn: spawnSpy as unknown as typeof spawn,
    });

    const meta = await adapter.inspect(
      'tiktok',
      'https://www.tiktok.com/@user/video/123456',
    );

    expect(meta.title).toBe('Demo Video');
    expect(meta.formats).toHaveLength(1);
    expect(spawnSpy).toHaveBeenCalledTimes(1);

    const [bin, args, opts] = spawnSpy.mock.calls[0] as unknown as [
      string,
      string[],
      { shell: boolean },
    ];
    expect(bin).toBe('yt-dlp');
    expect(opts.shell).toBe(false);
    expect(args.slice(-2)).toEqual([
      '--',
      'https://www.tiktok.com/@user/video/123456',
    ]);
  });

  it('mengembalikan 503 DOWNLOADER_ENGINE_UNAVAILABLE saat binary yt-dlp tidak ditemukan (ENOENT)', async () => {
    const fakeChild = createFakeChildProcess();
    const spawnSpy = vi.fn(() => {
      queueMicrotask(() => {
        const err = new Error('spawn yt-dlp ENOENT') as NodeJS.ErrnoException;
        err.code = 'ENOENT';
        fakeChild.emit('error', err);
      });
      return fakeChild;
    });

    const adapter = createYtDlpAdapter({
      ytDlpBin: 'yt-dlp-missing',
      ffmpegBin: 'ffmpeg',
      tempSweeper: createTempSweeper(),
      spawnFn: spawnSpy as unknown as typeof spawn,
    });

    await expect(
      adapter.inspect('tiktok', 'https://www.tiktok.com/@user/video/123456'),
    ).rejects.toMatchObject({
      statusCode: 503,
      errorCode: 'DOWNLOADER_ENGINE_UNAVAILABLE',
    });
  });

  it('memetakan stderr private video ke 404 MEDIA_NOT_FOUND', async () => {
    const fakeChild = createFakeChildProcess();
    const spawnSpy = vi.fn(() => {
      queueMicrotask(() => {
        fakeChild.stderr.end('ERROR: Private video. Sign in if you have been granted access');
        fakeChild.emit('close', 1);
      });
      return fakeChild;
    });

    const adapter = createYtDlpAdapter({
      ytDlpBin: 'yt-dlp',
      ffmpegBin: 'ffmpeg',
      tempSweeper: createTempSweeper(),
      spawnFn: spawnSpy as unknown as typeof spawn,
    });

    await expect(
      adapter.inspect('tiktok', 'https://www.tiktok.com/@user/video/private123'),
    ).rejects.toMatchObject({
      statusCode: 404,
      errorCode: 'MEDIA_NOT_FOUND',
    });
  });

  it('openDirectStream mengalirkan chunk pertama & chunk lanjutan tanpa kehilangan byte', async () => {
    const fakeChild = createFakeChildProcess();
    const spawnSpy = vi.fn(() => {
      queueMicrotask(() => {
        fakeChild.stdout.write(Buffer.from('PART1-'));
        fakeChild.stdout.end(Buffer.from('PART2'));
        fakeChild.emit('close', 0);
      });
      return fakeChild;
    });

    const adapter = createYtDlpAdapter({
      ytDlpBin: 'yt-dlp',
      ffmpegBin: 'ffmpeg',
      tempSweeper: createTempSweeper(),
      spawnFn: spawnSpy as unknown as typeof spawn,
    });

    const handle = await adapter.openDownloadStream({
      platform: 'tiktok',
      url: 'https://www.tiktok.com/@user/video/123456',
      formatSelector: '18',
      ext: 'mp4',
      filename: 'demo.mp4',
      mode: 'direct-stream',
      exp: Math.floor(Date.now() / 1000) + 600,
    });

    const text = await new Response(handle.stream).text();
    expect(text).toBe('PART1-PART2');
    await handle.cleanup();
  });

  it('openExtractMp3Stream langsung menolak 503 DOWNLOADER_ENGINE_UNAVAILABLE saat ffmpeg ENOENT (tidak hang)', async () => {
    const ytChild = createFakeChildProcess();
    const ffChild = createFakeChildProcess();
    const spawnSpy = vi
      .fn()
      .mockImplementationOnce(() => ytChild)
      .mockImplementationOnce(() => {
        queueMicrotask(() => {
          const err = new Error('spawn ffmpeg ENOENT') as NodeJS.ErrnoException;
          err.code = 'ENOENT';
          ffChild.emit('error', err);
        });
        return ffChild;
      });

    const adapter = createYtDlpAdapter({
      ytDlpBin: 'yt-dlp',
      ffmpegBin: 'ffmpeg-missing',
      tempSweeper: createTempSweeper(),
      spawnFn: spawnSpy as unknown as typeof spawn,
    });

    await expect(
      adapter.openDownloadStream({
        platform: 'tiktok',
        url: 'https://www.tiktok.com/@user/video/123456',
        formatSelector: 'mp3_192',
        ext: 'mp3',
        filename: 'demo.mp3',
        mode: 'extract-mp3',
        exp: Math.floor(Date.now() / 1000) + 600,
      }),
    ).rejects.toMatchObject({
      statusCode: 503,
      errorCode: 'DOWNLOADER_ENGINE_UNAVAILABLE',
    });
  });

  it('openMergeMp4Stream fail-fast 503 DOWNLOADER_ENGINE_UNAVAILABLE saat ffmpeg tidak tersedia', async () => {
    const probeChild = createFakeChildProcess();
    const spawnSpy = vi.fn(() => {
      queueMicrotask(() => {
        const err = new Error('spawn ffmpeg ENOENT') as NodeJS.ErrnoException;
        err.code = 'ENOENT';
        probeChild.emit('error', err);
      });
      return probeChild;
    });

    const adapter = createYtDlpAdapter({
      ytDlpBin: 'yt-dlp',
      ffmpegBin: 'ffmpeg-missing',
      tempSweeper: createTempSweeper(),
      spawnFn: spawnSpy as unknown as typeof spawn,
    });

    await expect(
      adapter.openDownloadStream({
        platform: 'tiktok',
        url: 'https://www.tiktok.com/@user/video/123456',
        formatSelector: 'bestvideo[height<=1080]+bestaudio/best',
        ext: 'mp4',
        filename: 'demo.mp4',
        mode: 'merge-mp4',
        exp: Math.floor(Date.now() / 1000) + 600,
      }),
    ).rejects.toMatchObject({
      statusCode: 503,
      errorCode: 'DOWNLOADER_ENGINE_UNAVAILABLE',
    });

    // Pastikan yt-dlp tidak sempat dijalankan karena probe ffmpeg sudah gagal cepat
    expect(spawnSpy).toHaveBeenCalledTimes(1);
    const [probedBin] = spawnSpy.mock.calls[0] as unknown as [string];
    expect(probedBin).toBe('ffmpeg-missing');
  });
});
