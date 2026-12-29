import { AppError } from '../../errors/appError.js';
import type {
  IMediaExtractorAdapter,
  RawMediaFormat,
  RawMediaMetadata,
} from './adapters/extractor.types.js';
import {
  createConcurrencySemaphore,
  type ConcurrencySemaphore,
} from './downloader.semaphore.js';
import type { DownloadTokenService } from './downloader.token.js';
import type {
  DownloaderPlatform,
  DownloadMode,
  DownloadQualityBadge,
  InspectedMediaResult,
  MediaFormatOption,
} from './downloader.types.js';
import {
  MAX_MEDIA_DURATION_SECONDS,
  sanitizeDownloadFilename,
  validatePlatformUrl,
} from './downloader.validator.js';

export interface DownloaderServiceOptions {
  primaryAdapter: IMediaExtractorAdapter;
  capCutFallbackAdapter?: IMediaExtractorAdapter;
  tokenService: DownloadTokenService;
  semaphore: ConcurrencySemaphore;
}

export interface PreparedDownloadStream {
  stream: ReadableStream<Uint8Array>;
  contentType: string;
  filename: string;
  contentLength?: number;
}

export interface DownloaderService {
  inspect(input: {
    platform: DownloaderPlatform;
    url: string;
  }): Promise<InspectedMediaResult>;
  openDownload(
    rawToken: string | undefined,
    signal?: AbortSignal,
  ): Promise<PreparedDownloadStream>;
  shutdown(): void;
}

const YOUTUBE_STANDARD_HEIGHTS = [2160, 1440, 1080, 720, 480, 360, 240, 144];
const INSPECT_CACHE_TTL_MS = 3 * 60 * 1000; // 3 menit cache metadata in-memory
const INSPECT_CACHE_MAX_ENTRIES = 150;

function estimateFilesize(
  fmt: RawMediaFormat,
  durationSeconds: number | null,
): number | null {
  if (fmt.filesize && fmt.filesize > 0) {
    return Math.round(fmt.filesize);
  }
  if (fmt.filesizeApprox && fmt.filesizeApprox > 0) {
    return Math.round(fmt.filesizeApprox);
  }
  if (fmt.tbr && fmt.tbr > 0 && durationSeconds && durationSeconds > 0) {
    return Math.round((fmt.tbr * 1000 * durationSeconds) / 8);
  }
  return null;
}

function estimateMp3Bytes(
  bitrateKbps: number,
  durationSeconds: number | null,
): number | null {
  if (!durationSeconds || durationSeconds <= 0) {
    return null;
  }
  return Math.round((bitrateKbps * 1000 * durationSeconds) / 8);
}

function formatResolution(fmt: RawMediaFormat): string | null {
  if (fmt.width && fmt.height) {
    return `${fmt.width}x${fmt.height}`;
  }
  if (fmt.height) {
    return `${fmt.height}p`;
  }
  return null;
}

function qualityBadgeForHeight(height: number | null): DownloadQualityBadge {
  if (height !== null && height >= 2160) return '4K';
  if (height !== null && height >= 720) return 'HD';
  return 'SD';
}

function youtubeHeightLabel(height: number): string {
  if (height >= 2160) return '2160p 4K Ultra HD';
  if (height >= 1440) return '1440p 2K QHD';
  if (height >= 1080) return '1080p Full HD';
  if (height >= 720) return '720p HD';
  return `${height}p SD`;
}

function normalizeYouTubeHeight(height: number): number {
  for (const bucket of YOUTUBE_STANDARD_HEIGHTS) {
    if (Math.abs(height - bucket) <= 32) {
      return bucket;
    }
  }
  return height;
}

function sanitizeThumbnailUrl(rawUrl: string | null): string | null {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function wrapStreamWithRelease(
  source: ReadableStream<Uint8Array>,
  onFinish: () => Promise<void>,
): ReadableStream<Uint8Array> {
  const reader = source.getReader();
  let finalized = false;

  const finalize = async () => {
    if (finalized) return;
    finalized = true;
    try {
      await onFinish();
    } catch {
      // Pastikan cleanup tidak pernah memunculkan unhandled rejection
    }
  };

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { done, value } = await reader.read();
        if (done) {
          controller.close();
          await finalize();
          return;
        }
        controller.enqueue(value);
      } catch (err) {
        controller.error(err);
        await finalize();
      }
    },
    async cancel(reason) {
      try {
        await reader.cancel(reason);
      } catch {
        // Abaikan error saat cancel
      } finally {
        await finalize();
      }
    },
  });
}

export function createDownloaderService(
  options: DownloaderServiceOptions,
): DownloaderService {
  const { primaryAdapter, capCutFallbackAdapter, tokenService, semaphore } = options;
  const inspectSemaphore = createConcurrencySemaphore(
    Math.max(2, semaphore.maxConcurrent),
  );
  const inspectCache = new Map<
    string,
    { metadata: RawMediaMetadata; usedCapCutFallback: boolean; expiresAt: number }
  >();
  const inFlightInspects = new Map<
    string,
    Promise<{ metadata: RawMediaMetadata; usedCapCutFallback: boolean }>
  >();

  function buildOption(params: {
    id: string;
    label: string;
    qualityBadge: DownloadQualityBadge;
    type: 'video' | 'audio';
    ext: 'mp4' | 'mp3';
    hasWatermark: boolean;
    resolution: string | null;
    filesizeApproxBytes: number | null;
    platform: DownloaderPlatform;
    sourceUrl: string;
    formatSelector: string;
    title: string;
    mode: DownloadMode;
  }): MediaFormatOption {
    const filename = sanitizeDownloadFilename(params.title, params.ext);
    const downloadToken = tokenService.sign({
      platform: params.platform,
      url: params.sourceUrl,
      formatSelector: params.formatSelector,
      ext: params.ext,
      filename,
      mode: params.mode,
    });

    return {
      id: params.id,
      label: params.label,
      qualityBadge: params.qualityBadge,
      type: params.type,
      ext: params.ext,
      hasWatermark: params.hasWatermark,
      resolution: params.resolution,
      filesizeApproxBytes: params.filesizeApproxBytes,
      downloadToken,
    };
  }

  function mapTikTokFormats(metadata: RawMediaMetadata): MediaFormatOption[] {
    const videoFormats = metadata.formats.filter(
      (f) => f.vcodec !== null && (f.ext === 'mp4' || f.acodec !== null),
    );
    const noWm = videoFormats
      .filter((f) => !f.hasWatermarkHint)
      .sort((a, b) => (b.height ?? 0) - (a.height ?? 0) || (b.tbr ?? 0) - (a.tbr ?? 0));
    const withWm = videoFormats
      .filter((f) => f.hasWatermarkHint)
      .sort((a, b) => (b.height ?? 0) - (a.height ?? 0));

    const results: MediaFormatOption[] = [];
    const hdCandidate = noWm[0];
    if (hdCandidate) {
      results.push(
        buildOption({
          id: 'tt_mp4_hd_nowm',
          label: 'HD Tanpa Watermark (MP4)',
          qualityBadge: qualityBadgeForHeight(hdCandidate.height ?? 1080),
          type: 'video',
          ext: 'mp4',
          hasWatermark: false,
          resolution: formatResolution(hdCandidate),
          filesizeApproxBytes: estimateFilesize(hdCandidate, metadata.durationSeconds),
          platform: 'tiktok',
          sourceUrl: metadata.sourceUrl,
          formatSelector: hdCandidate.formatId,
          title: metadata.title,
          mode: 'direct-stream',
        }),
      );
    }

    const sdCandidate = noWm.find(
      (f) =>
        f.formatId !== hdCandidate?.formatId &&
        (hdCandidate?.height === null ||
          f.height === null ||
          f.height < (hdCandidate?.height ?? 0)),
    );
    if (sdCandidate) {
      results.push(
        buildOption({
          id: 'tt_mp4_sd_nowm',
          label: 'SD Tanpa Watermark (MP4)',
          qualityBadge: 'SD',
          type: 'video',
          ext: 'mp4',
          hasWatermark: false,
          resolution: formatResolution(sdCandidate),
          filesizeApproxBytes: estimateFilesize(sdCandidate, metadata.durationSeconds),
          platform: 'tiktok',
          sourceUrl: metadata.sourceUrl,
          formatSelector: sdCandidate.formatId,
          title: metadata.title,
          mode: 'direct-stream',
        }),
      );
    }

    const wmCandidate = withWm[0];
    if (wmCandidate) {
      results.push(
        buildOption({
          id: 'tt_mp4_wm',
          label: 'Dengan Watermark (MP4)',
          qualityBadge: qualityBadgeForHeight(wmCandidate.height),
          type: 'video',
          ext: 'mp4',
          hasWatermark: true,
          resolution: formatResolution(wmCandidate),
          filesizeApproxBytes: estimateFilesize(wmCandidate, metadata.durationSeconds),
          platform: 'tiktok',
          sourceUrl: metadata.sourceUrl,
          formatSelector: wmCandidate.formatId,
          title: metadata.title,
          mode: 'direct-stream',
        }),
      );
    }

    if (results.length === 0) {
      results.push(
        buildOption({
          id: 'tt_mp4_best',
          label: 'HD Tanpa Watermark (MP4)',
          qualityBadge: 'HD',
          type: 'video',
          ext: 'mp4',
          hasWatermark: false,
          resolution: null,
          filesizeApproxBytes: null,
          platform: 'tiktok',
          sourceUrl: metadata.sourceUrl,
          formatSelector: 'best[ext=mp4]/best',
          title: metadata.title,
          mode: 'direct-stream',
        }),
      );
    }

    results.push(
      buildOption({
        id: 'tt_mp3_192',
        label: 'Audio MP3 (192 kbps)',
        qualityBadge: 'AUDIO',
        type: 'audio',
        ext: 'mp3',
        hasWatermark: false,
        resolution: null,
        filesizeApproxBytes: estimateMp3Bytes(192, metadata.durationSeconds),
        platform: 'tiktok',
        sourceUrl: metadata.sourceUrl,
        formatSelector: 'mp3_192',
        title: metadata.title,
        mode: 'extract-mp3',
      }),
    );

    return results;
  }

  function mapYouTubeFormats(metadata: RawMediaMetadata): MediaFormatOption[] {
    const byHeight = new Map<
      number,
      { progressive?: RawMediaFormat; adaptive?: RawMediaFormat }
    >();

    for (const fmt of metadata.formats) {
      if (!fmt.vcodec || !fmt.height || fmt.height < 100) {
        continue;
      }

      const bucket = normalizeYouTubeHeight(fmt.height);
      const entry = byHeight.get(bucket) ?? {};
      const isProgressiveMp4 = fmt.acodec !== null && fmt.ext === 'mp4';

      if (isProgressiveMp4) {
        if (!entry.progressive || (fmt.tbr ?? 0) > (entry.progressive.tbr ?? 0)) {
          entry.progressive = fmt;
        }
      } else {
        const prefersMp4 = fmt.ext === 'mp4';
        const existingIsMp4 = entry.adaptive?.ext === 'mp4';
        if (
          !entry.adaptive ||
          (prefersMp4 && !existingIsMp4) ||
          (prefersMp4 === existingIsMp4 && (fmt.tbr ?? 0) > (entry.adaptive.tbr ?? 0))
        ) {
          entry.adaptive = fmt;
        }
      }

      byHeight.set(bucket, entry);
    }

    const sortedHeights = Array.from(byHeight.keys()).sort((a, b) => b - a);
    const results: MediaFormatOption[] = [];

    for (const height of sortedHeights) {
      const entry = byHeight.get(height);
      if (!entry) continue;

      const progressive = entry.progressive;
      const adaptive = entry.adaptive;

      if (progressive) {
        results.push(
          buildOption({
            id: `yt_mp4_${height}`,
            label: youtubeHeightLabel(height),
            qualityBadge: qualityBadgeForHeight(height),
            type: 'video',
            ext: 'mp4',
            hasWatermark: false,
            resolution: formatResolution(progressive),
            filesizeApproxBytes: estimateFilesize(progressive, metadata.durationSeconds),
            platform: 'youtube',
            sourceUrl: metadata.sourceUrl,
            formatSelector: progressive.formatId,
            title: metadata.title,
            mode: 'direct-stream',
          }),
        );
      } else if (adaptive) {
        const selector = `bestvideo[height<=${height}][ext=mp4]+bestaudio[ext=m4a]/best[height<=${height}][ext=mp4]/best[height<=${height}]`;
        results.push(
          buildOption({
            id: `yt_mp4_${height}`,
            label: youtubeHeightLabel(height),
            qualityBadge: qualityBadgeForHeight(height),
            type: 'video',
            ext: 'mp4',
            hasWatermark: false,
            resolution: formatResolution(adaptive),
            filesizeApproxBytes: estimateFilesize(adaptive, metadata.durationSeconds),
            platform: 'youtube',
            sourceUrl: metadata.sourceUrl,
            formatSelector: selector,
            title: metadata.title,
            mode: 'merge-mp4',
          }),
        );
      }
    }

    const audioPresets: Array<{ bitrate: 128 | 192 | 320; desc: string }> = [
      { bitrate: 128, desc: 'MP3 Audio (128 kbps, Hemat)' },
      { bitrate: 192, desc: 'MP3 Audio (192 kbps, Seimbang)' },
      { bitrate: 320, desc: 'MP3 Audio (320 kbps, Kualitas Tertinggi)' },
    ];

    for (const preset of audioPresets) {
      results.push(
        buildOption({
          id: `yt_mp3_${preset.bitrate}`,
          label: preset.desc,
          qualityBadge: 'AUDIO',
          type: 'audio',
          ext: 'mp3',
          hasWatermark: false,
          resolution: null,
          filesizeApproxBytes: estimateMp3Bytes(
            preset.bitrate,
            metadata.durationSeconds,
          ),
          platform: 'youtube',
          sourceUrl: metadata.sourceUrl,
          formatSelector: `mp3_${preset.bitrate}`,
          title: metadata.title,
          mode: 'extract-mp3',
        }),
      );
    }

    return results;
  }

  function mapCapCutFormats(
    metadata: RawMediaMetadata,
    useFallbackMp3Selector = false,
  ): MediaFormatOption[] {
    const allVideoFormats = metadata.formats
      .filter((f) => f.vcodec !== null)
      .sort((a, b) => (b.height ?? 0) - (a.height ?? 0));
    const cleanVideos = allVideoFormats.filter((f) => !f.hasWatermarkHint);
    const chosenPool = cleanVideos.length > 0 ? cleanVideos : allVideoFormats;

    const results: MediaFormatOption[] = [];
    const hd = chosenPool[0];
    const sd = chosenPool[1];

    if (hd) {
      results.push(
        buildOption({
          id: 'cc_mp4_hd',
          label: hd.hasWatermarkHint
            ? 'HD (MP4)'
            : 'HD Tanpa Watermark (MP4)',
          qualityBadge: qualityBadgeForHeight(hd.height ?? 1080),
          type: 'video',
          ext: 'mp4',
          hasWatermark: hd.hasWatermarkHint,
          resolution: formatResolution(hd),
          filesizeApproxBytes: estimateFilesize(hd, metadata.durationSeconds),
          platform: 'capcut',
          sourceUrl: metadata.sourceUrl,
          formatSelector: hd.formatId,
          title: metadata.title,
          mode: 'direct-stream',
        }),
      );
    }

    if (sd) {
      results.push(
        buildOption({
          id: 'cc_mp4_sd',
          label: sd.hasWatermarkHint
            ? 'SD (MP4)'
            : 'SD Tanpa Watermark (MP4)',
          qualityBadge: 'SD',
          type: 'video',
          ext: 'mp4',
          hasWatermark: sd.hasWatermarkHint,
          resolution: formatResolution(sd),
          filesizeApproxBytes: estimateFilesize(sd, metadata.durationSeconds),
          platform: 'capcut',
          sourceUrl: metadata.sourceUrl,
          formatSelector: sd.formatId,
          title: metadata.title,
          mode: 'direct-stream',
        }),
      );
    }

    if (results.length === 0) {
      results.push(
        buildOption({
          id: 'cc_mp4_hd',
          label: 'HD Tanpa Watermark (MP4)',
          qualityBadge: 'HD',
          type: 'video',
          ext: 'mp4',
          hasWatermark: false,
          resolution: null,
          filesizeApproxBytes: null,
          platform: 'capcut',
          sourceUrl: metadata.sourceUrl,
          formatSelector: 'best[ext=mp4]/best',
          title: metadata.title,
          mode: 'direct-stream',
        }),
      );
    }

    results.push(
      buildOption({
        id: 'cc_mp3_192',
        label: 'Audio MP3 (192 kbps)',
        qualityBadge: 'AUDIO',
        type: 'audio',
        ext: 'mp3',
        hasWatermark: false,
        resolution: null,
        filesizeApproxBytes: estimateMp3Bytes(192, metadata.durationSeconds),
        platform: 'capcut',
        sourceUrl: metadata.sourceUrl,
        formatSelector: useFallbackMp3Selector ? 'capcut_mp3_192' : 'mp3_192',
        title: metadata.title,
        mode: 'extract-mp3',
      }),
    );

    return results;
  }

  return {
    async inspect({ platform, url }): Promise<InspectedMediaResult> {
      const normalizedUrl = validatePlatformUrl(platform, url);
      const cacheKey = `${platform}:${normalizedUrl}`;
      const now = Date.now();
      const cached = inspectCache.get(cacheKey);

      let metadata: RawMediaMetadata;
      let usedCapCutFallback = false;

      if (cached && cached.expiresAt > now) {
        metadata = cached.metadata;
        usedCapCutFallback = cached.usedCapCutFallback;
      } else {
        if (cached) {
          inspectCache.delete(cacheKey);
        }

        // Coalesce permintaan inspect paralel untuk URL identik + batasi concurrency anti-DoS
        let pending = inFlightInspects.get(cacheKey);
        if (!pending) {
          pending = inspectSemaphore
            .run(async () => {
              // Untuk CapCut, utamakan extractor khusus CapCut (lebih cepat & prioritaskan stream non-watermark)
              if (platform === 'capcut' && capCutFallbackAdapter) {
                try {
                  const capCutMeta = await capCutFallbackAdapter.inspect('capcut', normalizedUrl);
                  return { metadata: capCutMeta, usedCapCutFallback: true };
                } catch {
                  const primaryMeta = await primaryAdapter.inspect(platform, normalizedUrl);
                  return { metadata: primaryMeta, usedCapCutFallback: false };
                }
              }

              const primaryMeta = await primaryAdapter.inspect(platform, normalizedUrl);
              return { metadata: primaryMeta, usedCapCutFallback: false };
            })
            .finally(() => {
              inFlightInspects.delete(cacheKey);
            });
          inFlightInspects.set(cacheKey, pending);
        }

        const resolved = await pending;
        metadata = resolved.metadata;
        usedCapCutFallback = resolved.usedCapCutFallback;

        if (!metadata.isLive) {
          if (inspectCache.size >= INSPECT_CACHE_MAX_ENTRIES) {
            const oldestKey = inspectCache.keys().next().value;
            if (oldestKey) inspectCache.delete(oldestKey);
          }
          inspectCache.set(cacheKey, {
            metadata,
            usedCapCutFallback,
            expiresAt: Date.now() + INSPECT_CACHE_TTL_MS,
          });
        }
      }

      if (metadata.isLive) {
        throw new AppError(
          422,
          'UNSUPPORTED_MEDIA_TYPE',
          'Siaran langsung (livestream) tidak didukung untuk diunduh.',
        );
      }

      if (
        metadata.durationSeconds !== null &&
        metadata.durationSeconds > MAX_MEDIA_DURATION_SECONDS
      ) {
        throw new AppError(
          422,
          'UNSUPPORTED_MEDIA_TYPE',
          'Durasi video melebihi batas aman server (maksimal 2 jam).',
        );
      }

      let formats: MediaFormatOption[];
      if (platform === 'tiktok') {
        formats = mapTikTokFormats(metadata);
      } else if (platform === 'youtube') {
        formats = mapYouTubeFormats(metadata);
      } else {
        formats = mapCapCutFormats(metadata, usedCapCutFallback);
      }

      return {
        platform,
        title: metadata.title,
        author: metadata.author,
        durationSeconds: metadata.durationSeconds,
        thumbnailUrl: sanitizeThumbnailUrl(metadata.thumbnailUrl),
        formats,
      };
    },

    async openDownload(
      rawToken: string | undefined,
      signal?: AbortSignal,
    ): Promise<PreparedDownloadStream> {
      const trimmedToken = rawToken?.trim() ?? '';
      if (trimmedToken.length === 0) {
        throw new AppError(
          400,
          'MISSING_DOWNLOAD_TOKEN',
          'Parameter token unduhan wajib disertakan.',
        );
      }

      const payload = tokenService.verify(trimmedToken);
      const releaseSlot = semaphore.acquireOrThrow();

      try {
        const useFallbackFirst =
          payload.platform === 'capcut' &&
          capCutFallbackAdapter !== undefined &&
          (payload.formatSelector === 'capcut_hd' ||
            payload.formatSelector === 'capcut_sd' ||
            payload.formatSelector === 'capcut_mp3_192');

        const adapter = useFallbackFirst ? capCutFallbackAdapter : primaryAdapter;
        const handle = await adapter.openDownloadStream(payload, signal);

        const managedStream = wrapStreamWithRelease(handle.stream, async () => {
          try {
            await handle.cleanup();
          } finally {
            releaseSlot();
          }
        });

        return {
          stream: managedStream,
          contentType: handle.contentType,
          filename: payload.filename,
          contentLength: handle.contentLength,
        };
      } catch (err) {
        releaseSlot();
        throw err;
      }
    },

    shutdown(): void {
      primaryAdapter.killActiveProcesses();
      capCutFallbackAdapter?.killActiveProcesses();
    },
  };
}
