import { spawn, type ChildProcess } from 'node:child_process';
import { Readable } from 'node:stream';
import type { ReadableStream as NodeWebReadableStream } from 'node:stream/web';
import { AppError } from '../../../errors/appError.js';
import type {
  DownloaderPlatform,
  DownloadTokenPayload,
} from '../downloader.types.js';
import { validatePlatformUrl } from '../downloader.validator.js';
import type {
  DownloadStreamHandle,
  IMediaExtractorAdapter,
  RawMediaFormat,
  RawMediaMetadata,
} from './extractor.types.js';

const MAX_REDIRECT_HOPS = 5;
const FETCH_TIMEOUT_MS = 15_000;
const MAX_HTML_BYTES = 2 * 1024 * 1024;

const SAFE_CAPCUT_REDIRECT_SUFFIXES = [
  'capcut.com',
  'capcut.net',
  'capcutstatic.com',
  'byteoversea.com',
  'ibytedtos.com',
  'tiktokcdn.com',
  'tiktokcdn-us.com',
];

export interface CapCutFallbackOptions {
  ffmpegBin: string;
  fetchFn?: typeof fetch;
  spawnFn?: typeof spawn;
}

function isAllowedCapCutHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return SAFE_CAPCUT_REDIRECT_SUFFIXES.some(
    (suffix) => lower === suffix || lower.endsWith(`.${suffix}`),
  );
}

function assertSafeRedirectUrl(rawUrl: string): string {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new AppError(502, 'UPSTREAM_EXTRACTION_FAILED', 'URL redirect CapCut tidak valid.');
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new AppError(502, 'UPSTREAM_EXTRACTION_FAILED', 'Protokol redirect CapCut ditolak.');
  }
  if (parsed.username !== '' || parsed.password !== '' || parsed.port !== '') {
    throw new AppError(502, 'UPSTREAM_EXTRACTION_FAILED', 'Target redirect CapCut tidak aman.');
  }
  if (!isAllowedCapCutHost(parsed.hostname)) {
    throw new AppError(
      502,
      'UPSTREAM_EXTRACTION_FAILED',
      'Redirect CapCut keluar dari domain resmi yang diizinkan.',
    );
  }
  return parsed.toString();
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function unescapeJsonUrl(raw: string): string {
  return raw
    .replace(/\\u002F/gi, '/')
    .replace(/\\u0026/gi, '&')
    .replace(/\\\//g, '/');
}

function extractMetaTag(html: string, propertyName: string): string | null {
  const regex = new RegExp(
    `<meta[^>]+(?:property|name)=["']${propertyName}["'][^>]+content=["']([^"']+)["']`,
    'i',
  );
  const reverseRegex = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${propertyName}["']`,
    'i',
  );
  const matched = regex.exec(html)?.[1] ?? reverseRegex.exec(html)?.[1];
  return matched ? decodeHtmlEntities(matched.trim()) : null;
}

export function extractCapCutMediaFromHtml(
  html: string,
  sourceUrl: string,
): RawMediaMetadata {
  const title =
    extractMetaTag(html, 'og:title') ??
    /<title>([^<]+)<\/title>/i.exec(html)?.[1]?.trim() ??
    'CapCut Template Video';

  const thumbnailUrl = extractMetaTag(html, 'og:image');
  const ogVideo = extractMetaTag(html, 'og:video') ?? extractMetaTag(html, 'og:video:url');

  const candidateUrls = new Set<string>();
  if (ogVideo) {
    candidateUrls.add(ogVideo);
  }

  // Ekstraksi fallback dari payload JSON inline pada halaman template CapCut
  const jsonVideoRegex = /"(?:video_url|play_url|videoUrl|playUrl|video_play_url)"\s*:\s*"(https?:[^"\\]*(?:\\.[^"\\]*)*)"/gi;
  let match: RegExpExecArray | null;
  while ((match = jsonVideoRegex.exec(html)) !== null) {
    const raw = match[1];
    if (raw) {
      candidateUrls.add(unescapeJsonUrl(raw));
    }
  }

  const validVideoUrls: string[] = [];
  for (const candidate of candidateUrls) {
    try {
      const safe = assertSafeRedirectUrl(candidate);
      validVideoUrls.push(safe);
    } catch {
      // Abaikan URL yang bukan dari CDN resmi CapCut/ByteDance
    }
  }

  if (validVideoUrls.length === 0) {
    throw new AppError(
      404,
      'MEDIA_NOT_FOUND',
      'Video CapCut tidak ditemukan atau tautan template bersifat privat.',
    );
  }

  const formats: RawMediaFormat[] = validVideoUrls.slice(0, 2).map((videoUrl, index) => ({
    formatId: index === 0 ? 'capcut_hd' : 'capcut_sd',
    ext: 'mp4',
    vcodec: 'h264',
    acodec: 'aac',
    height: index === 0 ? 1080 : 720,
    width: index === 0 ? 1920 : 1280,
    filesize: null,
    filesizeApprox: null,
    formatNote: index === 0 ? 'HD No Watermark' : 'SD No Watermark',
    abr: null,
    tbr: null,
    url: videoUrl,
    hasWatermarkHint: false,
  }));

  return {
    platform: 'capcut',
    sourceUrl,
    title,
    author: null,
    durationSeconds: null,
    thumbnailUrl,
    isLive: false,
    formats,
  };
}

/**
 * Fallback extractor khusus CapCut jika `yt-dlp` gagal pada variasi halaman template.
 * Seluruh redirect & URL CDN diverifikasi terhadap allowlist CapCut/ByteDance (anti-SSRF).
 */
export function createCapCutFallbackAdapter(
  options: CapCutFallbackOptions,
): IMediaExtractorAdapter {
  const fetchImpl = options.fetchFn ?? fetch;
  const spawnProcess = options.spawnFn ?? spawn;
  const activeProcesses = new Set<ChildProcess>();

  async function safeFetchWithRedirectGuard(
    initialUrl: string,
    signal?: AbortSignal,
  ): Promise<Response> {
    let currentUrl = assertSafeRedirectUrl(initialUrl);

    for (let hop = 0; hop <= MAX_REDIRECT_HOPS; hop++) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
      const onParentAbort = () => controller.abort();
      signal?.addEventListener('abort', onParentAbort, { once: true });

      let res: Response;
      try {
        res = await fetchImpl(currentUrl, {
          method: 'GET',
          redirect: 'manual',
          signal: controller.signal,
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
            Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          },
        });
      } catch {
        throw new AppError(
          502,
          'UPSTREAM_EXTRACTION_FAILED',
          'Gagal menghubungi server CapCut.',
        );
      } finally {
        clearTimeout(timeout);
        signal?.removeEventListener('abort', onParentAbort);
      }

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get('location');
        if (!location) {
          throw new AppError(
            502,
            'UPSTREAM_EXTRACTION_FAILED',
            'Redirect CapCut tidak menyertakan tujuan.',
          );
        }
        const resolvedNext = new URL(location, currentUrl).toString();
        currentUrl = assertSafeRedirectUrl(resolvedNext);
        continue;
      }

      if (res.status === 404) {
        throw new AppError(404, 'MEDIA_NOT_FOUND', 'Tautan CapCut tidak ditemukan.');
      }

      if (!res.ok) {
        throw new AppError(
          502,
          'UPSTREAM_EXTRACTION_FAILED',
          'CapCut menolak permintaan ekstraksi sementara.',
        );
      }

      return res;
    }

    throw new AppError(
      502,
      'UPSTREAM_EXTRACTION_FAILED',
      'Terlalu banyak pengalihan pada tautan CapCut.',
    );
  }

  async function inspect(
    platform: DownloaderPlatform,
    url: string,
  ): Promise<RawMediaMetadata> {
    if (platform !== 'capcut') {
      throw new AppError(
        422,
        'INVALID_PLATFORM_URL',
        'Fallback adapter hanya mendukung platform CapCut.',
      );
    }

    const safeUrl = validatePlatformUrl('capcut', url);
    const res = await safeFetchWithRedirectGuard(safeUrl);
    const html = await res.text();

    if (Buffer.byteLength(html, 'utf8') > MAX_HTML_BYTES) {
      throw new AppError(
        502,
        'UPSTREAM_EXTRACTION_FAILED',
        'Halaman CapCut melebihi batas ukuran aman.',
      );
    }

    return extractCapCutMediaFromHtml(html, safeUrl);
  }

  async function openDownloadStream(
    payload: DownloadTokenPayload,
    signal?: AbortSignal,
  ): Promise<DownloadStreamHandle> {
    const metadata = await inspect('capcut', payload.url);
    const chosenFormat =
      metadata.formats.find((fmt) => fmt.formatId === payload.formatSelector) ??
      metadata.formats[0];

    if (!chosenFormat?.url) {
      throw new AppError(404, 'MEDIA_NOT_FOUND', 'Stream video CapCut tidak tersedia.');
    }

    const mediaRes = await safeFetchWithRedirectGuard(chosenFormat.url, signal);
    if (!mediaRes.body) {
      throw new AppError(502, 'UPSTREAM_STREAM_FAILED', 'Stream media CapCut kosong.');
    }

    if (payload.mode === 'extract-mp3') {
      const ffProc = spawnProcess(
        options.ffmpegBin,
        [
          '-hide_banner',
          '-loglevel',
          'error',
          '-i',
          'pipe:0',
          '-vn',
          '-c:a',
          'libmp3lame',
          '-b:a',
          '192k',
          '-f',
          'mp3',
          'pipe:1',
        ],
        { shell: false, stdio: ['pipe', 'pipe', 'pipe'] },
      );

      activeProcesses.add(ffProc);
      ffProc.once('close', () => activeProcesses.delete(ffProc));

      if (!ffProc.stdin || !ffProc.stdout) {
        ffProc.kill('SIGTERM');
        throw new AppError(502, 'UPSTREAM_STREAM_FAILED', 'Gagal konversi MP3 CapCut.');
      }

      const inputNodeStream = Readable.fromWeb(
        mediaRes.body as unknown as NodeWebReadableStream<Uint8Array>,
      );
      inputNodeStream.pipe(ffProc.stdin);
      ffProc.stdin.on('error', () => {
        inputNodeStream.destroy();
      });

      const onAbort = () => {
        inputNodeStream.destroy();
        ffProc.kill('SIGTERM');
      };
      signal?.addEventListener('abort', onAbort, { once: true });

      return {
        stream: Readable.toWeb(ffProc.stdout) as ReadableStream<Uint8Array>,
        contentType: 'audio/mpeg',
        cleanup: async () => {
          signal?.removeEventListener('abort', onAbort);
          inputNodeStream.destroy();
          if (!ffProc.killed && ffProc.exitCode === null) {
            ffProc.kill('SIGTERM');
          }
        },
      };
    }

    const contentLengthHeader = mediaRes.headers.get('content-length');
    const parsedLength =
      contentLengthHeader && /^\d+$/.test(contentLengthHeader)
        ? Number(contentLengthHeader)
        : undefined;

    return {
      stream: mediaRes.body,
      contentType: 'video/mp4',
      contentLength: parsedLength,
      cleanup: async () => {
        try {
          await mediaRes.body?.cancel();
        } catch {
          // Abaikan jika stream sudah tertutup
        }
      },
    };
  }

  function killActiveProcesses(): void {
    for (const proc of activeProcesses) {
      if (!proc.killed && proc.exitCode === null) {
        proc.kill('SIGTERM');
      }
    }
    activeProcesses.clear();
  }

  return {
    inspect,
    openDownloadStream,
    killActiveProcesses,
  };
}
