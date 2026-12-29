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
  'capcutvod.com',
  'capcutvod-us.com',
  'capcutcdn.com',
  'capcutcdn-us.com',
  'byteoversea.com',
  'ibytedtos.com',
  'ibyteimg.com',
  'tiktokcdn.com',
  'tiktokcdn-us.com',
  'tiktokcdn-eu.com',
  'tiktokv.com',
  'tiktokv.us',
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

function hasWatermarkUrlHint(rawUrl: string): boolean {
  const lower = rawUrl.toLowerCase();
  if (lower.includes('no_watermark') || lower.includes('nowatermark') || lower.includes('nowm')) {
    return false;
  }
  return (
    lower.includes('watermark=1') ||
    lower.includes('water_mark=1') ||
    lower.includes('is_watermark=1') ||
    lower.includes('_wm.') ||
    lower.includes('/wm/') ||
    lower.includes('download_addr')
  );
}

function unescapeJsonText(raw: string): string {
  try {
    return JSON.parse(`"${raw.replace(/"/g, '\\"')}"`) as string;
  } catch {
    return raw;
  }
}

export function extractCapCutMediaFromHtml(
  html: string,
  sourceUrl: string,
  resolvedUrl?: string,
): RawMediaMetadata {
  const ogTitle = extractMetaTag(html, 'og:title');
  const title =
    (ogTitle ? ogTitle.replace(/^CapCut template:\s*/i, '').trim() : null) ??
    /<title>([^<]+)<\/title>/i.exec(html)?.[1]?.trim() ??
    'CapCut Template Video';

  const thumbnailUrl = extractMetaTag(html, 'og:image');
  const ogUrl = extractMetaTag(html, 'og:url');
  const ogVideo = extractMetaTag(html, 'og:video') ?? extractMetaTag(html, 'og:video:url');

  // Identifikasi templateId asli dari URL hasil redirect / og:url (bukan sembarang ID di recommendList)
  const templateIdMatch =
    /template[-_]?(?:detail\/(?:[^/"?]+\/)?|id["']?\s*[:=]\s*["']?)(\d{10,24})/i.exec(
      resolvedUrl ?? '',
    ) ??
    /template[-_]?(?:detail\/(?:[^/"?]+\/)?|id["']?\s*[:=]\s*["']?)(\d{10,24})/i.exec(
      ogUrl ?? '',
    ) ??
    /template[-_]?(?:detail\/(?:[^/"?]+\/)?|id["']?\s*[:=]\s*["']?)(\d{10,24})/i.exec(
      sourceUrl,
    );

  // Cari blok objek detail milik templateId asli yang langsung memiliki videoUrl/coverUrl
  // dan HENTIKAN slice sebelum "recommendList" agar tidak pernah bocor ke template rekomendasi lain!
  let mainTemplateSlice: string | null = null;
  if (templateIdMatch?.[1]) {
    const idNeedle = `"templateId":"${templateIdMatch[1]}"`;
    let searchFrom = 0;
    while (true) {
      const idPos = html.indexOf(idNeedle, searchFrom);
      if (idPos === -1) break;
      searchFrom = idPos + idNeedle.length;

      let candidate = html.slice(idPos, Math.min(html.length, idPos + 3500));
      const recIdx = candidate.indexOf('"recommendList"');
      if (recIdx !== -1) {
        candidate = candidate.slice(0, recIdx);
      }
      // Hentikan juga bila bertemu templateId berbeda berikutnya
      const nextTidMatch = /"templateId"\s*:\s*"(\d{10,24})"/.exec(
        candidate.slice(idNeedle.length),
      );
      if (nextTidMatch && nextTidMatch[1] !== templateIdMatch[1]) {
        candidate = candidate.slice(0, idNeedle.length + nextTidMatch.index);
      }

      if (/"(?:no_watermark|noWatermark|play_url|playUrl|videoUrl|video_url|contentUrl)"/i.test(candidate)) {
        mainTemplateSlice = candidate;
        break;
      }
    }
  }

  const authorMatch = mainTemplateSlice
    ? /"author"\s*:\s*\{[^}]{0,300}"name"\s*:\s*"([^"]+)"/i.exec(mainTemplateSlice)
    : null;
  const author = authorMatch?.[1] ? unescapeJsonText(authorMatch[1]).trim() : null;

  const widthMatch = mainTemplateSlice
    ? /"videoWidth"\s*:\s*(\d+)/i.exec(mainTemplateSlice)
    : null;
  const heightMatch = mainTemplateSlice
    ? /"videoHeight"\s*:\s*(\d+)/i.exec(mainTemplateSlice)
    : null;
  const durationMsMatch = mainTemplateSlice
    ? /"templateDuration"\s*:\s*(\d+)/i.exec(mainTemplateSlice)
    : null;

  const detectedWidth = widthMatch?.[1] ? Number.parseInt(widthMatch[1], 10) : null;
  const detectedHeight = heightMatch?.[1] ? Number.parseInt(heightMatch[1], 10) : null;
  const durationSeconds = durationMsMatch?.[1]
    ? Math.max(1, Math.round(Number.parseInt(durationMsMatch[1], 10) / 1000))
    : null;

  // Prioritaskan URL tanpa watermark dari blok template utama sebelum og:video (JANGAN scan recommendList)
  const prioritizedCandidates: Array<{ url: string; priority: number; watermarkHint: boolean }> = [];
  const seenUrls = new Set<string>();

  const pushCandidate = (rawUrl: string, basePriority: number) => {
    try {
      const safe = assertSafeRedirectUrl(rawUrl);
      if (seenUrls.has(safe)) return;
      seenUrls.add(safe);
      const wm = hasWatermarkUrlHint(safe);
      prioritizedCandidates.push({
        url: safe,
        priority: wm ? basePriority + 10 : basePriority,
        watermarkHint: wm,
      });
    } catch {
      // Abaikan URL yang bukan dari CDN resmi CapCut/ByteDance
    }
  };

  const jsonScope =
    mainTemplateSlice ?? (html.includes('"recommendList"') ? null : html);

  if (jsonScope) {
    const cleanFieldRegex =
      /"(?:no_watermark|noWatermark|video_no_watermark|without_watermark|play_url|playUrl|video_play_url)"\s*:\s*"(https?:[^"\\]*(?:\\.[^"\\]*)*)"/gi;
    let match: RegExpExecArray | null;
    while ((match = cleanFieldRegex.exec(jsonScope)) !== null) {
      if (match[1]) pushCandidate(unescapeJsonUrl(match[1]), 1);
    }

    const primaryVideoRegex =
      /"(?:video_url|videoUrl|contentUrl)"\s*:\s*"(https?:[^"\\]*(?:\\.[^"\\]*)*)"/gi;
    while ((match = primaryVideoRegex.exec(jsonScope)) !== null) {
      if (match[1]) pushCandidate(unescapeJsonUrl(match[1]), 2);
    }
  }

  if (ogVideo) {
    pushCandidate(ogVideo, 3);
  }

  // Fallback ke bagian HTML sebelum recommendList hanya jika belum ada kandidat sama sekali
  if (prioritizedCandidates.length === 0 && html.includes('"recommendList"')) {
    const safeHtml = html.slice(0, html.indexOf('"recommendList"'));
    const fallbackRegex =
      /"(?:no_watermark|play_url|video_url|videoUrl|playUrl|video_play_url)"\s*:\s*"(https?:[^"\\]*(?:\\.[^"\\]*)*)"/gi;
    let match: RegExpExecArray | null;
    while ((match = fallbackRegex.exec(safeHtml)) !== null) {
      if (match[1]) pushCandidate(unescapeJsonUrl(match[1]), 4);
    }
  }

  prioritizedCandidates.sort((a, b) => a.priority - b.priority);

  if (prioritizedCandidates.length === 0) {
    throw new AppError(
      404,
      'MEDIA_NOT_FOUND',
      'Video CapCut tidak ditemukan atau tautan template bersifat privat.',
    );
  }

  const formats: RawMediaFormat[] = prioritizedCandidates.slice(0, 2).map((item, index) => ({
    formatId: index === 0 ? 'capcut_hd' : 'capcut_sd',
    ext: 'mp4',
    vcodec: 'h264',
    acodec: 'aac',
    height: detectedHeight ?? (index === 0 ? 1080 : 720),
    width: detectedWidth ?? (index === 0 ? 1920 : 1280),
    filesize: null,
    filesizeApprox: null,
    formatNote: item.watermarkHint
      ? 'Watermark'
      : index === 0
        ? 'HD No Watermark'
        : 'SD No Watermark',
    abr: null,
    tbr: null,
    url: item.url,
    hasWatermarkHint: item.watermarkHint,
  }));

  return {
    platform: 'capcut',
    sourceUrl,
    title,
    author,
    durationSeconds,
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
  ): Promise<{ response: Response; finalUrl: string }> {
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

      return { response: res, finalUrl: currentUrl };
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
    const { response: res, finalUrl } = await safeFetchWithRedirectGuard(safeUrl);
    const html = await res.text();

    if (Buffer.byteLength(html, 'utf8') > MAX_HTML_BYTES) {
      throw new AppError(
        502,
        'UPSTREAM_EXTRACTION_FAILED',
        'Halaman CapCut melebihi batas ukuran aman.',
      );
    }

    return extractCapCutMediaFromHtml(html, safeUrl, finalUrl);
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

    const { response: mediaRes } = await safeFetchWithRedirectGuard(chosenFormat.url, signal);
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
