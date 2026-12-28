import { describe, expect, it, vi } from 'vitest';
import { AppError } from '../../errors/appError.js';
import type {
  DownloadStreamHandle,
  IMediaExtractorAdapter,
  RawMediaMetadata,
} from './adapters/extractor.types.js';
import { createConcurrencySemaphore } from './downloader.semaphore.js';
import { createDownloaderService } from './downloader.service.js';
import { createDownloadTokenService } from './downloader.token.js';

const TEST_SECRET = 'service-unit-test-secret-key-at-least-32-chars';

function createStreamFromText(text: string): ReadableStream<Uint8Array> {
  const bytes = new TextEncoder().encode(text);
  return new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(bytes);
      controller.close();
    },
  });
}

function createMockAdapter(overrides?: Partial<IMediaExtractorAdapter>): IMediaExtractorAdapter {
  return {
    inspect: vi.fn<IMediaExtractorAdapter['inspect']>(),
    openDownloadStream: vi.fn<IMediaExtractorAdapter['openDownloadStream']>(),
    killActiveProcesses: vi.fn<IMediaExtractorAdapter['killActiveProcesses']>(),
    ...overrides,
  };
}

describe('downloader.service', () => {
  it('memetakan format YouTube multi-resolusi (adaptive merge + progressive) & 3 bitrate MP3', async () => {
    const mockMetadata: RawMediaMetadata = {
      platform: 'youtube',
      sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      title: 'Contoh Video / 4K "Demo"',
      author: 'Karyaku Channel',
      durationSeconds: 180,
      thumbnailUrl: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
      isLive: false,
      formats: [
        {
          formatId: '18',
          ext: 'mp4',
          vcodec: 'avc1',
          acodec: 'mp4a',
          height: 360,
          width: 640,
          filesize: 11_000_000,
          filesizeApprox: null,
          formatNote: '360p',
          abr: 96,
          tbr: 500,
          url: null,
          hasWatermarkHint: false,
        },
        {
          formatId: '137',
          ext: 'mp4',
          vcodec: 'avc1',
          acodec: null,
          height: 1080,
          width: 1920,
          filesize: 45_000_000,
          filesizeApprox: null,
          formatNote: '1080p',
          abr: null,
          tbr: 2500,
          url: null,
          hasWatermarkHint: false,
        },
        {
          formatId: '313',
          ext: 'webm',
          vcodec: 'vp9',
          acodec: null,
          height: 2160,
          width: 3840,
          filesize: 120_000_000,
          filesizeApprox: null,
          formatNote: '2160p',
          abr: null,
          tbr: 8000,
          url: null,
          hasWatermarkHint: false,
        },
      ],
    };

    const primaryAdapter = createMockAdapter({
      inspect: vi.fn().mockResolvedValue(mockMetadata),
    });
    const tokenService = createDownloadTokenService({ secret: TEST_SECRET });
    const semaphore = createConcurrencySemaphore(2);
    const service = createDownloaderService({
      primaryAdapter,
      tokenService,
      semaphore,
    });

    const result = await service.inspect({
      platform: 'youtube',
      url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    });

    expect(result.platform).toBe('youtube');
    expect(result.formats.map((f) => f.id)).toEqual([
      'yt_mp4_2160',
      'yt_mp4_1080',
      'yt_mp4_360',
      'yt_mp3_128',
      'yt_mp3_192',
      'yt_mp3_320',
    ]);

    const fmt4k = result.formats[0]!;
    const fmt360 = result.formats[2]!;
    const fmtMp3 = result.formats[4]!;

    expect(fmt4k.qualityBadge).toBe('4K');
    expect(tokenService.verify(fmt4k.downloadToken).mode).toBe('merge-mp4');
    expect(tokenService.verify(fmt360.downloadToken).mode).toBe('direct-stream');
    expect(tokenService.verify(fmtMp3.downloadToken).mode).toBe('extract-mp3');
    expect(tokenService.verify(fmt4k.downloadToken).filename).toBe(
      'Contoh_Video_4K_Demo.mp4',
    );
  });

  it('memetakan format TikTok (HD No Watermark, SD No Watermark, Watermark, MP3)', async () => {
    const primaryAdapter = createMockAdapter({
      inspect: vi.fn().mockResolvedValue({
        platform: 'tiktok',
        sourceUrl: 'https://www.tiktok.com/@user/video/123',
        title: 'TikTok Clip',
        author: '@user',
        durationSeconds: 30,
        thumbnailUrl: 'javascript:alert(1)', // harus disanitasi menjadi null!
        isLive: false,
        formats: [
          {
            formatId: 'h264_1080p',
            ext: 'mp4',
            vcodec: 'h264',
            acodec: 'aac',
            height: 1080,
            width: 1920,
            filesize: 5_000_000,
            filesizeApprox: null,
            formatNote: 'No Watermark',
            abr: null,
            tbr: 1500,
            url: null,
            hasWatermarkHint: false,
          },
          {
            formatId: 'h264_540p',
            ext: 'mp4',
            vcodec: 'h264',
            acodec: 'aac',
            height: 540,
            width: 960,
            filesize: 2_000_000,
            filesizeApprox: null,
            formatNote: 'No Watermark',
            abr: null,
            tbr: 700,
            url: null,
            hasWatermarkHint: false,
          },
          {
            formatId: 'download_addr',
            ext: 'mp4',
            vcodec: 'h264',
            acodec: 'aac',
            height: 720,
            width: 1280,
            filesize: 3_000_000,
            filesizeApprox: null,
            formatNote: 'watermark',
            abr: null,
            tbr: 900,
            url: null,
            hasWatermarkHint: true,
          },
        ],
      } satisfies RawMediaMetadata),
    });

    const service = createDownloaderService({
      primaryAdapter,
      tokenService: createDownloadTokenService({ secret: TEST_SECRET }),
      semaphore: createConcurrencySemaphore(2),
    });

    const result = await service.inspect({
      platform: 'tiktok',
      url: 'https://www.tiktok.com/@user/video/123',
    });

    expect(result.thumbnailUrl).toBeNull();
    expect(result.formats.map((f) => f.id)).toEqual([
      'tt_mp4_hd_nowm',
      'tt_mp4_sd_nowm',
      'tt_mp4_wm',
      'tt_mp3_192',
    ]);
    expect(result.formats[2]!.hasWatermark).toBe(true);
  });

  it('menolak livestream dan video berdurasi > 2 jam dengan 422 UNSUPPORTED_MEDIA_TYPE', async () => {
    const primaryAdapter = createMockAdapter({
      inspect: vi
        .fn()
        .mockResolvedValueOnce({
          platform: 'youtube',
          sourceUrl: 'https://www.youtube.com/watch?v=live123',
          title: 'Live Stream',
          author: 'Live',
          durationSeconds: null,
          thumbnailUrl: null,
          isLive: true,
          formats: [],
        })
        .mockResolvedValueOnce({
          platform: 'youtube',
          sourceUrl: 'https://www.youtube.com/watch?v=long123',
          title: 'Very Long Video',
          author: 'Long',
          durationSeconds: 7201,
          thumbnailUrl: null,
          isLive: false,
          formats: [],
        }),
    });

    const service = createDownloaderService({
      primaryAdapter,
      tokenService: createDownloadTokenService({ secret: TEST_SECRET }),
      semaphore: createConcurrencySemaphore(2),
    });

    await expect(
      service.inspect({
        platform: 'youtube',
        url: 'https://www.youtube.com/watch?v=live123',
      }),
    ).rejects.toMatchObject({
      statusCode: 422,
      errorCode: 'UNSUPPORTED_MEDIA_TYPE',
    });

    await expect(
      service.inspect({
        platform: 'youtube',
        url: 'https://www.youtube.com/watch?v=long123',
      }),
    ).rejects.toMatchObject({
      statusCode: 422,
      errorCode: 'UNSUPPORTED_MEDIA_TYPE',
    });
  });

  it('menggunakan fallback CapCut adapter jika primary adapter gagal', async () => {
    const primaryAdapter = createMockAdapter({
      inspect: vi
        .fn()
        .mockRejectedValue(
          new AppError(502, 'UPSTREAM_EXTRACTION_FAILED', 'yt-dlp failed'),
        ),
    });

    const capCutFallbackAdapter = createMockAdapter({
      inspect: vi.fn().mockResolvedValue({
        platform: 'capcut',
        sourceUrl: 'https://www.capcut.com/t/Zs8abc/',
        title: 'Template CapCut',
        author: null,
        durationSeconds: 15,
        thumbnailUrl: 'https://p16.capcutstatic.com/thumb.jpg',
        isLive: false,
        formats: [
          {
            formatId: 'capcut_hd',
            ext: 'mp4',
            vcodec: 'h264',
            acodec: 'aac',
            height: 1080,
            width: 1920,
            filesize: null,
            filesizeApprox: null,
            formatNote: 'HD No Watermark',
            abr: null,
            tbr: null,
            url: 'https://v16.capcutstatic.com/video.mp4',
            hasWatermarkHint: false,
          },
        ],
      } satisfies RawMediaMetadata),
      openDownloadStream: vi.fn().mockResolvedValue({
        stream: createStreamFromText('mp4-bytes'),
        contentType: 'video/mp4',
        cleanup: vi.fn().mockResolvedValue(undefined),
      } satisfies DownloadStreamHandle),
    });

    const tokenService = createDownloadTokenService({ secret: TEST_SECRET });
    const semaphore = createConcurrencySemaphore(1);
    const service = createDownloaderService({
      primaryAdapter,
      capCutFallbackAdapter,
      tokenService,
      semaphore,
    });

    const inspected = await service.inspect({
      platform: 'capcut',
      url: 'https://www.capcut.com/t/Zs8abc/',
    });

    expect(inspected.formats[0]!.id).toBe('cc_mp4_hd');

    const prepared = await service.openDownload(inspected.formats[0]!.downloadToken);
    expect(semaphore.activeCount).toBe(1);

    const text = await new Response(prepared.stream).text();
    expect(text).toBe('mp4-bytes');
    expect(semaphore.activeCount).toBe(0);
    expect(capCutFallbackAdapter.openDownloadStream).toHaveBeenCalledTimes(1);
  });

  it('menolak token kosong (400) dan selalu melepas slot semaphore saat stream selesai atau gagal', async () => {
    const cleanup = vi.fn().mockResolvedValue(undefined);
    const primaryAdapter = createMockAdapter({
      openDownloadStream: vi
        .fn()
        .mockResolvedValueOnce({
          stream: createStreamFromText('hello'),
          contentType: 'video/mp4',
          cleanup,
        })
        .mockRejectedValueOnce(
          new AppError(502, 'UPSTREAM_STREAM_FAILED', 'upstream down'),
        ),
    });

    const tokenService = createDownloadTokenService({ secret: TEST_SECRET });
    const semaphore = createConcurrencySemaphore(1);
    const service = createDownloaderService({
      primaryAdapter,
      tokenService,
      semaphore,
    });

    await expect(service.openDownload(undefined)).rejects.toMatchObject({
      statusCode: 400,
      errorCode: 'MISSING_DOWNLOAD_TOKEN',
    });

    const token = tokenService.sign({
      platform: 'youtube',
      url: 'https://youtu.be/dQw4w9WgXcQ',
      formatSelector: '18',
      ext: 'mp4',
      filename: 'demo.mp4',
      mode: 'direct-stream',
    });

    const prepared = await service.openDownload(token);
    expect(semaphore.activeCount).toBe(1);
    expect(await new Response(prepared.stream).text()).toBe('hello');
    expect(cleanup).toHaveBeenCalledTimes(1);
    expect(semaphore.activeCount).toBe(0);

    await expect(service.openDownload(token)).rejects.toMatchObject({
      statusCode: 502,
      errorCode: 'UPSTREAM_STREAM_FAILED',
    });
    expect(semaphore.activeCount).toBe(0);
  });
});
