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
const DEFAULT_STREAM_START_TIMEOUT_MS = 30_000;
const DEFAULT_MERGE_TIMEOUT_MS = 5 * 60 * 1000;
const MAX_INSPECT_STDOUT_BYTES = 8 * 1024 * 1024; // 8 MB batas aman JSON metadata
const MAX_STDERR_BYTES = 32 * 1024;
const YOUTUBE_EXTRACTOR_ARGS = [
  '--extractor-args',
  'youtube:player_client=android_vr,android,default;skip=hls,translated_subs',
] as const;

export interface YtDlpAdapterOptions {
  ytDlpBin: string;
  ffmpegBin: string;
  tempSweeper: TempSweeper;
  inspectTimeoutMs?: number;
  streamStartTimeoutMs?: number;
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
    lower.includes('ffmpeg is not installed') ||
    lower.includes('ffmpeg not found') ||
    lower.includes('ffprobe and ffmpeg not found')
  ) {
    return new AppError(
      503,
      'DOWNLOADER_ENGINE_UNAVAILABLE',
      'Penggabungan video/audio membutuhkan ffmpeg yang aktif di server.',
    );
  }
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
  const streamStartTimeoutMs =
    options.streamStartTimeoutMs ?? DEFAULT_STREAM_START_TIMEOUT_MS;
  const mergeTimeoutMs = options.mergeTimeoutMs ?? DEFAULT_MERGE_TIMEOUT_MS;
  const activeProcesses = new Set<ChildProcess>();
  let ffmpegVerified = false;

  async function assertFfmpegAvailable(): Promise<void> {
    if (ffmpegVerified) return;

    await new Promise<void>((resolve, reject) => {
      const child = spawnProcess(options.ffmpegBin, ['-version'], {
        shell: false,
        stdio: 'ignore',
      });
      trackProcess(child);

      let settled = false;
      const finish = (err?: Error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        if (err) {
          safeKill(child);
          reject(err);
        } else {
          ffmpegVerified = true;
          resolve();
        }
      };

      const timeout = setTimeout(() => {
        finish(
          new AppError(
            503,
            'DOWNLOADER_ENGINE_UNAVAILABLE',
            'Penggabungan video/audio membutuhkan ffmpeg yang aktif di server.',
          ),
        );
      }, 3000);

      child.on('error', () => {
        finish(
          new AppError(
            503,
            'DOWNLOADER_ENGINE_UNAVAILABLE',
            'Penggabungan video/audio membutuhkan ffmpeg yang aktif di server.',
          ),
        );
      });

      child.on('close', (code) => {
        if (code === 0) {
          finish();
        } else {
          finish(
            new AppError(
              503,
              'DOWNLOADER_ENGINE_UNAVAILABLE',
              'Penggabungan video/audio membutuhkan ffmpeg yang aktif di server.',
            ),
          );
        }
      });
    });
  }

  /**
   * Menunggu byte pertama dari stdout sebelum HTTP 200 dikirim agar kegagalan awal
   * (mis. ENOENT yt-dlp/ffmpeg, video privat, atau stream kosong 0 byte)
   * dikembalikan sebagai JSON error 4xx/5xx yang bersih, bukan file 0 byte atau hang.
   */
  async function primeNodeReadableToWebStream(params: {
    stdout: NodeJS.ReadableStream;
    watchedProcesses: Array<{ proc: ChildProcess; label: 'yt-dlp' | 'ffmpeg' }>;
    getStderr: () => string;
    cleanup: () => Promise<void>;
    signal?: AbortSignal;
  }): Promise<ReadableStream<Uint8Array>> {
    const { stdout, watchedProcesses, getStderr, cleanup, signal } = params;

    let endedBeforeHandOff = false;
    let errorBeforeHandOff: unknown = null;
    const bufferedChunks: Buffer[] = [];
    let onHandOffData: ((buf: Buffer) => void) | null = null;
    let onHandOffEnd: (() => void) | null = null;
    let onHandOffError: ((err: unknown) => void) | null = null;

    await new Promise<void>((resolve, reject) => {
      if (signal?.aborted) {
        reject(new AppError(502, 'UPSTREAM_STREAM_FAILED', 'Unduhan dibatalkan klien.'));
        return;
      }

      let settled = false;
      const cleanups: Array<() => void> = [];

      const detachAll = () => {
        clearTimeout(timeout);
        for (const fn of cleanups) fn();
      };

      const fail = (err: Error) => {
        if (settled) return;
        settled = true;
        detachAll();
        void cleanup().finally(() => reject(err));
      };

      const succeed = (chunk: Buffer) => {
        if (settled) return;
        settled = true;
        detachAll();
        bufferedChunks.push(chunk);

        // Pasang listener handoff secara sinkron agar chunk/end yang muncul
        // di tick yang sama tidak pernah hilang sebelum ReadableStream.start() jalan.
        stdout.on('data', (next: Buffer | Uint8Array | string) => {
          const nextBuf = Buffer.isBuffer(next)
            ? next
            : typeof next === 'string'
              ? Buffer.from(next)
              : Buffer.from(next);
          if (nextBuf.length === 0) return;
          if (onHandOffData) {
            onHandOffData(nextBuf);
          } else {
            bufferedChunks.push(nextBuf);
          }
        });
        stdout.once('end', () => {
          if (onHandOffEnd) {
            onHandOffEnd();
          } else {
            endedBeforeHandOff = true;
          }
        });
        stdout.once('error', (err) => {
          if (onHandOffError) {
            onHandOffError(err);
          } else {
            errorBeforeHandOff = err;
          }
        });

        stdout.pause();
        resolve();
      };

      const timeout = setTimeout(() => {
        fail(
          new AppError(
            502,
            'UPSTREAM_STREAM_FAILED',
            'Waktu tunggu awal stream media habis. Silakan coba lagi.',
          ),
        );
      }, streamStartTimeoutMs);

      const onAbort = () => {
        fail(new AppError(502, 'UPSTREAM_STREAM_FAILED', 'Unduhan dibatalkan klien.'));
      };
      if (signal) {
        signal.addEventListener('abort', onAbort, { once: true });
        cleanups.push(() => signal.removeEventListener('abort', onAbort));
      }

      const onData = (chunk: Buffer | Uint8Array | string) => {
        const buf = Buffer.isBuffer(chunk)
          ? chunk
          : typeof chunk === 'string'
            ? Buffer.from(chunk)
            : Buffer.from(chunk);
        if (buf.length > 0) {
          succeed(buf);
        }
      };

      const onEnd = () => {
        fail(mapYtDlpError(getStderr(), 'UPSTREAM_STREAM_FAILED'));
      };

      const onStreamError = (err: NodeJS.ErrnoException) => {
        if (err.code === 'ENOENT') {
          fail(
            new AppError(
              503,
              'DOWNLOADER_ENGINE_UNAVAILABLE',
              'Engine pengunduh media belum tersedia di server.',
            ),
          );
          return;
        }
        fail(mapYtDlpError(getStderr(), 'UPSTREAM_STREAM_FAILED'));
      };

      stdout.on('data', onData);
      stdout.once('end', onEnd);
      stdout.once('error', onStreamError);
      cleanups.push(() => {
        stdout.off('data', onData);
        stdout.off('end', onEnd);
        stdout.off('error', onStreamError);
      });

      for (const { proc, label } of watchedProcesses) {
        const onProcError = (err: NodeJS.ErrnoException) => {
          if (err.code === 'ENOENT') {
            fail(
              new AppError(
                503,
                'DOWNLOADER_ENGINE_UNAVAILABLE',
                label === 'ffmpeg'
                  ? 'Konversi audio MP3 membutuhkan ffmpeg yang aktif di server.'
                  : 'Engine ekstraksi media (yt-dlp) belum tersedia di server.',
              ),
            );
            return;
          }
          fail(mapYtDlpError(getStderr(), 'UPSTREAM_STREAM_FAILED'));
        };

        const onProcClose = (code: number | null) => {
          if (code !== 0) {
            fail(mapYtDlpError(getStderr(), 'UPSTREAM_STREAM_FAILED'));
          }
        };

        proc.once('error', onProcError);
        proc.once('close', onProcClose);
        cleanups.push(() => {
          proc.off('error', onProcError);
          proc.off('close', onProcClose);
        });
      }
    });

    let activeController: ReadableStreamDefaultController<Uint8Array> | null = null;
    let streamClosed = false;

    const safeClose = () => {
      if (streamClosed) return;
      streamClosed = true;
      try {
        activeController?.close();
      } catch {
        // Controller mungkin sudah ditutup/dibatalkan
      }
    };

    const safeError = (err: unknown) => {
      if (streamClosed) return;
      streamClosed = true;
      try {
        activeController?.error(err);
      } catch {
        // Abaikan jika sudah tertutup
      }
    };

    return new ReadableStream<Uint8Array>({
      start(controller) {
        activeController = controller;

        for (const buffered of bufferedChunks) {
          controller.enqueue(new Uint8Array(buffered));
        }
        bufferedChunks.length = 0;

        if (errorBeforeHandOff) {
          safeError(errorBeforeHandOff);
          return;
        }
        if (endedBeforeHandOff) {
          safeClose();
          return;
        }

        onHandOffData = (nextBuf: Buffer) => {
          if (streamClosed) return;
          controller.enqueue(new Uint8Array(nextBuf));
          if (controller.desiredSize !== null && controller.desiredSize <= 0) {
            stdout.pause();
          }
        };
        onHandOffEnd = safeClose;
        onHandOffError = safeError;
      },
      pull() {
        if (!streamClosed) {
          stdout.resume();
        }
      },
      async cancel() {
        streamClosed = true;
        await cleanup();
      },
    });
  }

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
      '--socket-timeout',
      '10',
      ...(platform === 'youtube' ? YOUTUBE_EXTRACTOR_ARGS : []),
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
      '--no-mtime',
      '--concurrent-fragments',
      '4',
      '--buffer-size',
      '16K',
      '--no-warnings',
      '--ignore-config',
      '--quiet',
      ...(payload.platform === 'youtube' ? YOUTUBE_EXTRACTOR_ARGS : []),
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

    let stderrText = '';
    child.stderr?.on('data', (chunk: Buffer) => {
      if (stderrText.length < MAX_STDERR_BYTES) {
        stderrText += chunk.toString('utf8');
      }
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

    child.once('close', () => {
      signal?.removeEventListener('abort', onAbort);
    });

    const webStream = await primeNodeReadableToWebStream({
      stdout: child.stdout,
      watchedProcesses: [{ proc: child, label: 'yt-dlp' }],
      getStderr: () => stderrText,
      cleanup,
      signal,
    });

    // Pasang error listener pasca-prime agar error runtime tak memicu uncaughtException
    child.on('error', (err) => {
      child.stdout?.destroy(err);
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
      '--no-mtime',
      '--concurrent-fragments',
      '4',
      '--buffer-size',
      '16K',
      '--no-warnings',
      '--ignore-config',
      '--quiet',
      ...(payload.platform === 'youtube' ? YOUTUBE_EXTRACTOR_ARGS : []),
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

    let stderrText = '';
    const collectStderr = (chunk: Buffer) => {
      if (stderrText.length < MAX_STDERR_BYTES) {
        stderrText += chunk.toString('utf8');
      }
    };
    ytProc.stderr?.on('data', collectStderr);
    ffProc.stderr?.on('data', collectStderr);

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

    const webStream = await primeNodeReadableToWebStream({
      stdout: ffProc.stdout,
      watchedProcesses: [
        { proc: ytProc, label: 'yt-dlp' },
        { proc: ffProc, label: 'ffmpeg' },
      ],
      getStderr: () => stderrText,
      cleanup,
      signal,
    });

    // Pasang error listener pasca-prime agar error lanjutan tak memicu uncaughtException
    ytProc.on('error', (err) => {
      safeKill(ffProc);
      ffProc.stdout?.destroy(err);
    });
    ffProc.on('error', (err) => {
      safeKill(ytProc);
      ffProc.stdout?.destroy(err);
    });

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

    // Fail-fast sebelum mengunduh stream terpisah jika ffmpeg tidak aktif di server
    await assertFfmpegAvailable();

    const tempFilePath = await options.tempSweeper.createTempFilePath('mp4');

    const args = [
      '-f',
      safeSelector,
      '--merge-output-format',
      'mp4',
      '--ffmpeg-location',
      options.ffmpegBin,
      '--postprocessor-args',
      'ffmpeg:-movflags +faststart',
      '--no-playlist',
      '--no-part',
      '--no-mtime',
      '--concurrent-fragments',
      '4',
      '--no-warnings',
      '--ignore-config',
      '--quiet',
      ...(payload.platform === 'youtube' ? YOUTUBE_EXTRACTOR_ARGS : []),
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
      // Zero-Disk-Retention: pastikan file temp & fragmen parsial (.f*.mp4/.m4a) langsung terhapus bila merge gagal
      if (options.tempSweeper.safeUnlinkStem) {
        await options.tempSweeper.safeUnlinkStem(tempFilePath);
      } else {
        await options.tempSweeper.safeUnlink(tempFilePath);
      }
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
