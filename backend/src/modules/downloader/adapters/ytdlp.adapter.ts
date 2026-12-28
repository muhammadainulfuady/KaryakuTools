import { spawn, type ChildProcess } from 'node:child_process';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { AppError } from '../../../errors/appError.js';
import type {
  DownloaderPlatform,
  DownloadTokenPayload,
} from '../downloader.types.js';
import {
  validateFormatSelector,
  validatePlatformUrl,
} from '../downloader.validator.js';
import type {
  DownloadStreamHandle,
  IMediaExtractorAdapter,
  RawMediaFormat,
  RawMediaMetadata,
} from './extractor.types.js';
import type { TempSweeper } from './tempSweeper.js';

const DEFAULT_INSPECT_TIMEOUT_MS = 30_000;
const DEFAULT_MERGE_TIMEOUT_MS = 5 * 60 * 1000;
const MAX_INSPECT_STDOUT_BYTES = 8 * 1024 * 1024; // 8 MB batas aman JSON metadata
const MAX_STDERR_BYTES = 32 * 1024;

export interface YtDlpAdapterOptions {
  ytDlpBin: string;
  ffmpegBin: string;
  tempSweeper: TempSweeper;
  inspectTimeoutMs?: number;
  mergeTimeoutMs?: number;
  spawnFn?: typeof spawn;
}

interface YtDlpRawJsonFormat {
  format_id?: unknown;
  ext?: unknown;
  vcodec?: unknown;
  acodec?: unknown;
  height?: unknown;
  width?: unknown;
  filesize?: unknown;
  filesize_approx?: unknown;
  format_note?: unknown;
  abr?: unknown;
  tbr?: unknown;
  url?: unknown;
}

interface YtDlpRawJson {
  title?: unknown;
  uploader?: unknown;
  channel?: unknown;
  creator?: unknown;
  duration?: unknown;
  thumbnail?: unknown;
  is_live?: unknown;
  live_status?: unknown;
  formats?: unknown;
}

function asNullableString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

function asNullableNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? value
    : null;
}

function isWatermarkNote(note: string | null, formatId: string): boolean {
  const combined = `${note ?? ''} ${formatId}`.toLowerCase();
  if (combined.includes('no watermark') || combined.includes('nowm')) {
    return false;
  }
  return combined.includes('watermark') || combined.includes('download_addr');
}

function mapYtDlpError(stderr: string, fallbackCode: 'UPSTREAM_EXTRACTION_FAILED' | 'UPSTREAM_STREAM_FAILED'): AppError {
  const lower = stderr.toLowerCase();
  if (
    lower.includes('private video') ||
    lower.includes('video unavailable') ||
    lower.includes('not available') ||
    lower.includes('removed') ||
    lower.includes('404') ||
    lower.includes('does not exist')
  ) {
    return new AppError(
      404,
      'MEDIA_NOT_FOUND',
      'Video tidak ditemukan, bersifat privat, atau sudah dihapus oleh pemiliknya.',
    );
  }

  return new AppError(
    502,
    fallbackCode,
    fallbackCode === 'UPSTREAM_EXTRACTION_FAILED'
      ? 'Gagal mengambil metadata media dari platform sumber. Silakan coba lagi.'
      : 'Gagal mengalirkan stream media dari platform sumber. Silakan coba lagi.',
  );
}

function parseMp3Bitrate(formatSelector: string): string {
  const match = /^mp3_(\d{2,3})$/.exec(formatSelector);
  const bitrate = match?.[1];
  if (bitrate === '128' || bitrate === '192' || bitrate === '320') {
    return bitrate;
  }
  return '192';
}

function safeKill(proc: ChildProcess | null): void {
  if (!proc || proc.killed || proc.exitCode !== null) {
    return;
  }
  try {
    proc.kill('SIGTERM');
  } catch {
    // Abaikan jika proses sudah berhenti
  }
}

export function createYtDlpAdapter(
  options: YtDlpAdapterOptions,
): IMediaExtractorAdapter {
  const spawnProcess = options.spawnFn ?? spawn;
  const inspectTimeoutMs = options.inspectTimeoutMs ?? DEFAULT_INSPECT_TIMEOUT_MS;
  const mergeTimeoutMs = options.mergeTimeoutMs ?? DEFAULT_MERGE_TIMEOUT_MS;
  const activeProcesses = new Set<ChildProcess>();

  function trackProcess(proc: ChildProcess): void {
    activeProcesses.add(proc);
    const untrack = () => {
      activeProcesses.delete(proc);
    };
    proc.once('close', untrack);
    proc.once('error', untrack);
  }

  async function inspect(
    platform: DownloaderPlatform,
    url: string,
  ): Promise<RawMediaMetadata> {
    const safeUrl = validatePlatformUrl(platform, url);

    const args = [
      '--dump-single-json',
      '--no-playlist',
      '--no-warnings',
      '--ignore-config',
      '--skip-download',
      '--no-call-home',
      '--socket-timeout',
      '10',
      ...(platform === 'youtube'
        ? ['--extractor-args', 'youtube:skip=hls,translated_subs']
        : []),
      '--',
      safeUrl,
    ];

    const rawOutput = await new Promise<string>((resolve, reject) => {
      const child = spawnProcess(options.ytDlpBin, args, {
        shell: false,
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      trackProcess(child);

      let stdoutChunks: Buffer[] = [];
      let stdoutSize = 0;
      let stderrText = '';
      let settled = false;

      const finishReject = (err: Error) => {
        if (!settled) {
          settled = true;
          clearTimeout(timeout);
          safeKill(child);
          reject(err);
        }
      };

      const finishResolve = (out: string) => {
        if (!settled) {
          settled = true;
          clearTimeout(timeout);
          resolve(out);
        }
      };

      const timeout = setTimeout(() => {
        finishReject(
          new AppError(
            502,
            'UPSTREAM_EXTRACTION_FAILED',
            'Waktu pengambilan metadata media habis. Silakan coba lagi.',
          ),
        );
      }, inspectTimeoutMs);

      child.stdout?.on('data', (chunk: Buffer) => {
        stdoutSize += chunk.length;
        if (stdoutSize > MAX_INSPECT_STDOUT_BYTES) {
          finishReject(
            new AppError(
              502,
              'UPSTREAM_EXTRACTION_FAILED',
              'Ukuran respons metadata terlalu besar.',
            ),
          );
          return;
        }
        stdoutChunks.push(chunk);
      });

      child.stderr?.on('data', (chunk: Buffer) => {
        if (stderrText.length < MAX_STDERR_BYTES) {
          stderrText += chunk.toString('utf8');
        }
      });

      child.on('error', (err: NodeJS.ErrnoException) => {
        if (err.code === 'ENOENT') {
          finishReject(
            new AppError(
              503,
              'DOWNLOADER_ENGINE_UNAVAILABLE',
              'Engine ekstraksi media (yt-dlp) belum tersedia di server.',
            ),
          );
          return;
        }
        finishReject(
          new AppError(
            502,
            'UPSTREAM_EXTRACTION_FAILED',
            'Gagal menjalankan engine ekstraksi media.',
          ),
        );
      });

      child.on('close', (code) => {
        if (code !== 0) {
          finishReject(mapYtDlpError(stderrText, 'UPSTREAM_EXTRACTION_FAILED'));
          return;
        }
        finishResolve(Buffer.concat(stdoutChunks).toString('utf8'));
      });
    });

    let parsed: YtDlpRawJson;
    try {
      parsed = JSON.parse(rawOutput) as YtDlpRawJson;
    } catch {
      throw new AppError(
        502,
        'UPSTREAM_EXTRACTION_FAILED',
        'Metadata media dari platform sumber tidak dapat dibaca.',
      );
    }

    const rawFormats = Array.isArray(parsed.formats)
      ? (parsed.formats as YtDlpRawJsonFormat[])
      : [];

    const formats: RawMediaFormat[] = rawFormats
      .map((fmt): RawMediaFormat | null => {
        const formatId = asNullableString(fmt.format_id);
        const ext = asNullableString(fmt.ext)?.toLowerCase();
        if (!formatId || !ext) {
          return null;
        }
        const vcodecRaw = asNullableString(fmt.vcodec);
        const acodecRaw = asNullableString(fmt.acodec);
        const formatNote = asNullableString(fmt.format_note);
        return {
          formatId,
          ext,
          vcodec: vcodecRaw === 'none' ? null : vcodecRaw,
          acodec: acodecRaw === 'none' ? null : acodecRaw,
          height: asNullableNumber(fmt.height),
          width: asNullableNumber(fmt.width),
          filesize: asNullableNumber(fmt.filesize),
          filesizeApprox: asNullableNumber(fmt.filesize_approx),
          formatNote,
          abr: asNullableNumber(fmt.abr),
          tbr: asNullableNumber(fmt.tbr),
          url: asNullableString(fmt.url),
          hasWatermarkHint: isWatermarkNote(formatNote, formatId),
        };
      })
      .filter((item): item is RawMediaFormat => item !== null);

    const isLive =
      parsed.is_live === true ||
      parsed.live_status === 'is_live' ||
      parsed.live_status === 'is_upcoming';

    return {
      platform,
      sourceUrl: safeUrl,
      title: asNullableString(parsed.title) ?? 'KaryakuTools Media',
      author:
        asNullableString(parsed.uploader) ??
        asNullableString(parsed.channel) ??
        asNullableString(parsed.creator),
      durationSeconds: asNullableNumber(parsed.duration),
      thumbnailUrl: asNullableString(parsed.thumbnail),
      isLive,
      formats,
    };
  }

  async function openDirectStream(
    payload: DownloadTokenPayload,
    signal?: AbortSignal,
  ): Promise<DownloadStreamHandle> {
    const safeUrl = validatePlatformUrl(payload.platform, payload.url);
    const safeSelector = validateFormatSelector(payload.formatSelector);

    const args = [
      '-f',
      safeSelector,
      '-o',
      '-',
      '--no-playlist',
      '--no-part',
      '--no-warnings',
      '--quiet',
      '--',
      safeUrl,
    ];

    const child = spawnProcess(options.ytDlpBin, args, {
      shell: false,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    trackProcess(child);

    if (!child.stdout) {
      safeKill(child);
      throw new AppError(
        502,
        'UPSTREAM_STREAM_FAILED',
        'Stream output media tidak tersedia.',
      );
    }

    // Drain stderr agar pipe OS tidak penuh (anti-deadlock) dan tangkap spawn error agar tidak crash server
    child.stderr?.resume();
    child.on('error', (err) => {
      child.stdout?.destroy(err);
    });

    const onAbort = () => safeKill(child);
    signal?.addEventListener('abort', onAbort, { once: true });

    let cleaned = false;
    const cleanup = async () => {
      if (cleaned) return;
      cleaned = true;
      signal?.removeEventListener('abort', onAbort);
      safeKill(child);
    };

    const webStream = Readable.toWeb(child.stdout) as ReadableStream<Uint8Array>;
    child.once('close', () => {
      signal?.removeEventListener('abort', onAbort);
    });

    return {
      stream: webStream,
      contentType: payload.ext === 'mp3' ? 'audio/mpeg' : 'video/mp4',
      cleanup,
    };
  }

  async function openExtractMp3Stream(
    payload: DownloadTokenPayload,
    signal?: AbortSignal,
  ): Promise<DownloadStreamHandle> {
    const safeUrl = validatePlatformUrl(payload.platform, payload.url);
    const bitrate = parseMp3Bitrate(payload.formatSelector);

    const ytArgs = [
      '-f',
      'bestaudio/best',
      '-o',
      '-',
      '--no-playlist',
      '--no-part',
      '--no-warnings',
      '--quiet',
      '--',
      safeUrl,
    ];

    const ffmpegArgs = [
      '-hide_banner',
      '-loglevel',
      'error',
      '-i',
      'pipe:0',
      '-vn',
      '-c:a',
      'libmp3lame',
      '-b:a',
      `${bitrate}k`,
      '-f',
      'mp3',
      'pipe:1',
    ];

    const ytProc = spawnProcess(options.ytDlpBin, ytArgs, {
      shell: false,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const ffProc = spawnProcess(options.ffmpegBin, ffmpegArgs, {
      shell: false,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    trackProcess(ytProc);
    trackProcess(ffProc);

    if (!ytProc.stdout || !ffProc.stdin || !ffProc.stdout) {
      safeKill(ytProc);
      safeKill(ffProc);
      throw new AppError(
        502,
        'UPSTREAM_STREAM_FAILED',
        'Gagal membangun pipeline konversi audio MP3.',
      );
    }

    ytProc.stdout.pipe(ffProc.stdin);
    // Drain stderr & tangkap error kedua child process agar tidak pernah memicu uncaught error / deadlock pipe
    ytProc.stderr?.resume();
    ffProc.stderr?.resume();
    ytProc.on('error', (err) => {
      safeKill(ffProc);
      ffProc.stdout?.destroy(err);
    });
    ffProc.on('error', (err) => {
      safeKill(ytProc);
      ffProc.stdout?.destroy(err);
    });
    // Hindari EPIPE uncaught jika ffmpeg selesai lebih dulu
    ffProc.stdin.on('error', () => {
      safeKill(ytProc);
    });

    const onAbort = () => {
      safeKill(ytProc);
      safeKill(ffProc);
    };
    signal?.addEventListener('abort', onAbort, { once: true });

    let cleaned = false;
    const cleanup = async () => {
      if (cleaned) return;
      cleaned = true;
      signal?.removeEventListener('abort', onAbort);
      safeKill(ytProc);
      safeKill(ffProc);
    };

    ffProc.once('close', () => {
      signal?.removeEventListener('abort', onAbort);
      safeKill(ytProc);
    });

    const webStream = Readable.toWeb(ffProc.stdout) as ReadableStream<Uint8Array>;

    return {
      stream: webStream,
      contentType: 'audio/mpeg',
      cleanup,
    };
  }

  async function openMergeMp4Stream(
    payload: DownloadTokenPayload,
    signal?: AbortSignal,
  ): Promise<DownloadStreamHandle> {
    const safeUrl = validatePlatformUrl(payload.platform, payload.url);
    const safeSelector = validateFormatSelector(payload.formatSelector);
    const tempFilePath = await options.tempSweeper.createTempFilePath('mp4');

    const args = [
      '-f',
      safeSelector,
      '--merge-output-format',
      'mp4',
      '--ffmpeg-location',
      options.ffmpegBin,
      '--no-playlist',
      '--no-part',
      '--no-warnings',
      '--quiet',
      '-o',
      tempFilePath,
      '--',
      safeUrl,
    ];

    try {
      await new Promise<void>((resolve, reject) => {
        if (signal?.aborted) {
          reject(new AppError(502, 'UPSTREAM_STREAM_FAILED', 'Unduhan dibatalkan klien.'));
          return;
        }

        const child = spawnProcess(options.ytDlpBin, args, {
          shell: false,
          stdio: ['ignore', 'ignore', 'pipe'],
        });
        trackProcess(child);

        let stderrText = '';
        let settled = false;

        const finish = (err?: Error) => {
          if (settled) return;
          settled = true;
          clearTimeout(timeout);
          signal?.removeEventListener('abort', onAbort);
          if (err) {
            safeKill(child);
            reject(err);
          } else {
            resolve();
          }
        };

        const onAbort = () => {
          finish(new AppError(502, 'UPSTREAM_STREAM_FAILED', 'Unduhan dibatalkan klien.'));
        };
        signal?.addEventListener('abort', onAbort, { once: true });

        const timeout = setTimeout(() => {
          finish(
            new AppError(
              502,
              'UPSTREAM_STREAM_FAILED',
              'Proses penggabungan video melebihi batas waktu.',
            ),
          );
        }, mergeTimeoutMs);

        child.stderr?.on('data', (chunk: Buffer) => {
          if (stderrText.length < MAX_STDERR_BYTES) {
            stderrText += chunk.toString('utf8');
          }
        });

        child.on('error', (err: NodeJS.ErrnoException) => {
          if (err.code === 'ENOENT') {
            finish(
              new AppError(
                503,
                'DOWNLOADER_ENGINE_UNAVAILABLE',
                'Engine yt-dlp/ffmpeg belum tersedia di server.',
              ),
            );
            return;
          }
          finish(new AppError(502, 'UPSTREAM_STREAM_FAILED', 'Gagal memproses merge video.'));
        });

        child.on('close', (code) => {
          if (code !== 0) {
            finish(mapYtDlpError(stderrText, 'UPSTREAM_STREAM_FAILED'));
            return;
          }
          finish();
        });
      });

      let fileInfo;
      try {
        fileInfo = await stat(tempFilePath);
      } catch (statErr) {
        if ((statErr as NodeJS.ErrnoException).code === 'ENOENT') {
          throw new AppError(
            503,
            'DOWNLOADER_ENGINE_UNAVAILABLE',
            'Penggabungan video membutuhkan ffmpeg yang aktif di server.',
          );
        }
        throw statErr;
      }
      const nodeStream = createReadStream(tempFilePath);

      let cleaned = false;
      const cleanup = async () => {
        if (cleaned) return;
        cleaned = true;
        nodeStream.destroy();
        await options.tempSweeper.safeUnlink(tempFilePath);
      };

      const onAbort = () => {
        void cleanup();
      };
      signal?.addEventListener('abort', onAbort, { once: true });
      nodeStream.once('close', () => {
        signal?.removeEventListener('abort', onAbort);
        void cleanup();
      });

      const webStream = Readable.toWeb(nodeStream) as ReadableStream<Uint8Array>;

      return {
        stream: webStream,
        contentType: 'video/mp4',
        contentLength: fileInfo.size,
        cleanup,
      };
    } catch (err) {
      // Zero-Disk-Retention: pastikan file temp langsung terhapus bila merge gagal
      await options.tempSweeper.safeUnlink(tempFilePath);
      throw err;
    }
  }

  async function openDownloadStream(
    payload: DownloadTokenPayload,
    signal?: AbortSignal,
  ): Promise<DownloadStreamHandle> {
    if (payload.mode === 'extract-mp3') {
      return openExtractMp3Stream(payload, signal);
    }
    if (payload.mode === 'merge-mp4') {
      return openMergeMp4Stream(payload, signal);
    }
    return openDirectStream(payload, signal);
  }

  function killActiveProcesses(): void {
    for (const proc of activeProcesses) {
      safeKill(proc);
    }
    activeProcesses.clear();
  }

  return {
    inspect,
    openDownloadStream,
    killActiveProcesses,
  };
}
