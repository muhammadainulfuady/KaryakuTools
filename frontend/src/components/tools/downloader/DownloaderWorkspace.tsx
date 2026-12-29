import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { ToolCatalogItem } from '../../../data/toolsCatalog';
import { useLanguage } from '../../../i18n';
import {
  ApiClientError,
  apiClient,
  buildDownloadStreamUrl,
  formatApiErrorMessage,
  type ApiErrorEnvelope,
  type DownloaderFormatItem,
  type DownloaderInspectResult,
  type DownloaderPlatform,
} from '../../../lib/apiClient';
import {
  extractFilenameFromContentDisposition,
  sanitizeFallbackFilename,
  triggerBlobDownload,
} from '../../../utils/triggerDownload';
import { Alert, Badge, Button, Card, Input, Skeleton } from '../../ui';
import { ToolPageShell } from '../ToolPageShell';

export interface DownloaderWorkspaceProps {
  platform: DownloaderPlatform;
  tool: ToolCatalogItem;
  placeholderUrl: string;
  allowedHosts: readonly string[];
}

function isAllowedPlatformUrl(raw: string, allowedHosts: readonly string[]): boolean {
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    return allowedHosts.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
  } catch {
    return false;
  }
}

function isSafeHttpThumbnail(url: string | null): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function formatDuration(seconds: number | null): string | null {
  if (seconds === null || !Number.isFinite(seconds) || seconds <= 0) return null;
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function formatFileSize(bytes: number | null): string | null {
  if (bytes === null || !Number.isFinite(bytes) || bytes <= 0) return null;
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `~${mb.toFixed(1)} MB`;
  const kb = bytes / 1024;
  return `~${Math.round(kb)} KB`;
}

export function DownloaderWorkspace({
  platform,
  tool,
  placeholderUrl,
  allowedHosts,
}: DownloaderWorkspaceProps) {
  const { language, pick } = useLanguage();
  const isId = language === 'id';
  const shortName = pick(tool.shortName);

  const [url, setUrl] = useState('');
  const [urlError, setUrlError] = useState<string | undefined>();
  const [inspectError, setInspectError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [media, setMedia] = useState<DownloaderInspectResult | null>(null);
  const [thumbFailed, setThumbFailed] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewError, setPreviewError] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadProgressLabel, setDownloadProgressLabel] = useState<string | undefined>();
  const [downloadError, setDownloadError] = useState<string | undefined>();

  const downloadAbortRef = useRef<AbortController | null>(null);
  const lastInspectedUrlRef = useRef<string>('');

  useEffect(() => {
    return () => {
      downloadAbortRef.current?.abort();
    };
  }, []);

  function cancelActiveDownload() {
    downloadAbortRef.current?.abort();
    downloadAbortRef.current = null;
    setDownloadingId(null);
    setDownloadProgressLabel(undefined);
  }

  async function requestDownloadStream(
    token: string,
    signal: AbortSignal,
  ): Promise<Response> {
    const downloadHref = buildDownloadStreamUrl(token);
    const response = await fetch(downloadHref, {
      method: 'GET',
      signal,
    });

    const contentType = response.headers.get('Content-Type') ?? '';
    if (!response.ok || contentType.toLowerCase().includes('application/json')) {
      let errBody: Partial<ApiErrorEnvelope> | null = null;
      try {
        errBody = (await response.json()) as Partial<ApiErrorEnvelope>;
      } catch {
        errBody = null;
      }
      const retryHeader = response.headers.get('Retry-After');
      const retryAfterSeconds = retryHeader ? Number.parseInt(retryHeader, 10) : undefined;
      throw new ApiClientError({
        statusCode: response.status,
        errorCode:
          errBody?.errorCode ??
          (response.status === 429 ? 'RATE_LIMIT_EXCEEDED' : 'UPSTREAM_STREAM_FAILED'),
        message: errBody?.message ?? `HTTP ${response.status}`,
        details: errBody?.details,
        retryAfterSeconds: Number.isFinite(retryAfterSeconds) ? retryAfterSeconds : undefined,
      });
    }

    return response;
  }

  async function handleDownload(fmt: DownloaderFormatItem) {
    if (downloadingId !== null) return;

    setDownloadError(undefined);
    setDownloadingId(fmt.id);
    setDownloadProgressLabel(isId ? 'Menyiapkan unduhan...' : 'Preparing download...');

    const controller = new AbortController();
    downloadAbortRef.current = controller;

    try {
      let activeFmt = fmt;
      let response: Response;

      try {
        response = await requestDownloadStream(activeFmt.downloadToken, controller.signal);
      } catch (firstErr) {
        // Jika token 10 menit sudah kedaluwarsa, perbarui otomatis di belakang layar lalu lanjutkan unduh
        if (
          firstErr instanceof ApiClientError &&
          firstErr.errorCode === 'INVALID_OR_EXPIRED_TOKEN' &&
          lastInspectedUrlRef.current
        ) {
          setDownloadProgressLabel(isId ? 'Memperbarui sesi...' : 'Refreshing link...');
          const refreshed = await apiClient.inspectMedia(
            { platform, url: lastInspectedUrlRef.current },
            controller.signal,
          );
          setMedia(refreshed);
          const matchedFmt =
            refreshed.formats.find((item) => item.id === fmt.id) ??
            refreshed.formats.find(
              (item) => item.type === fmt.type && item.ext === fmt.ext,
            );
          if (!matchedFmt) {
            throw firstErr;
          }
          activeFmt = matchedFmt;
          setDownloadProgressLabel(isId ? 'Menyiapkan unduhan...' : 'Preparing download...');
          response = await requestDownloadStream(activeFmt.downloadToken, controller.signal);
        } else {
          throw firstErr;
        }
      }

      const contentType = response.headers.get('Content-Type') ?? '';
      const contentLengthHeader = response.headers.get('Content-Length');
      const totalBytes =
        contentLengthHeader && /^\d+$/.test(contentLengthHeader)
          ? Number.parseInt(contentLengthHeader, 10)
          : activeFmt.filesizeApproxBytes ?? 0;

      let fileBlob: Blob;
      if (response.body && typeof response.body.getReader === 'function') {
        const reader = response.body.getReader();
        const chunks: BlobPart[] = [];
        let receivedBytes = 0;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value && value.byteLength > 0) {
            chunks.push(value);
            receivedBytes += value.byteLength;
            if (totalBytes > 0) {
              const pct = Math.min(99, Math.round((receivedBytes / totalBytes) * 100));
              setDownloadProgressLabel(
                isId ? `Mengunduh ${pct}%...` : `Downloading ${pct}%...`,
              );
            } else {
              const mb = (receivedBytes / (1024 * 1024)).toFixed(1);
              setDownloadProgressLabel(
                isId ? `Mengunduh ${mb} MB...` : `Downloading ${mb} MB...`,
              );
            }
          }
        }

        fileBlob = new Blob(chunks, {
          type: contentType || (activeFmt.ext === 'mp3' ? 'audio/mpeg' : 'video/mp4'),
        });
      } else {
        fileBlob = await response.blob();
      }

      if (fileBlob.size === 0) {
        throw new ApiClientError({
          statusCode: 502,
          errorCode: 'UPSTREAM_STREAM_FAILED',
          message: 'Empty media stream',
        });
      }

      const headerFilename = extractFilenameFromContentDisposition(
        response.headers.get('Content-Disposition'),
      );
      const filename =
        headerFilename ??
        sanitizeFallbackFilename(media?.title ?? 'karyakutools-media', activeFmt.ext);

      triggerBlobDownload(fileBlob, filename);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setDownloadError(formatApiErrorMessage(err, language));
    } finally {
      if (downloadAbortRef.current === controller) {
        downloadAbortRef.current = null;
      }
      setDownloadingId(null);
      setDownloadProgressLabel(undefined);
    }
  }

  async function runInspect(targetUrl: string) {
    cancelActiveDownload();
    setUrlError(undefined);
    setInspectError(undefined);
    setDownloadError(undefined);
    setThumbFailed(false);
    setPreviewOpen(false);
    setPreviewError(false);

    const cleaned = targetUrl.trim();
    if (!cleaned) {
      setUrlError(
        isId
          ? `Tempel tautan video ${shortName} terlebih dahulu.`
          : `Please paste a ${shortName} video link first.`,
      );
      return;
    }

    if (!isAllowedPlatformUrl(cleaned, allowedHosts)) {
      setUrlError(
        isId
          ? `Tautan ini bukan berasal dari ${shortName}. Pastikan alamat tautannya benar.`
          : `This link is not from ${shortName}. Please check the URL and try again.`,
      );
      return;
    }

    setLoading(true);
    try {
      const inspected = await apiClient.inspectMedia({ platform, url: cleaned });
      lastInspectedUrlRef.current = cleaned;
      setMedia(inspected);
    } catch (err) {
      setMedia(null);
      setInspectError(formatApiErrorMessage(err, language));
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runInspect(url);
  }

  const videoFormats = media?.formats.filter((fmt) => fmt.type === 'video') ?? [];
  const audioFormats = media?.formats.filter((fmt) => fmt.type === 'audio') ?? [];
  const durationLabel = formatDuration(media?.durationSeconds ?? null);

  // Pilih format MP4 paling ringan & cepat untuk pratinjau pemutar video di halaman
  const previewVideoFormat =
    videoFormats.find((fmt) => fmt.id === 'yt_mp4_360') ??
    videoFormats.find((fmt) => fmt.qualityBadge === 'SD') ??
    videoFormats[videoFormats.length - 1] ??
    null;
  const previewStreamUrl = previewVideoFormat
    ? buildDownloadStreamUrl(previewVideoFormat.downloadToken, { inline: true })
    : null;

  function renderFormatRow(fmt: DownloaderFormatItem) {
    const sizeText = formatFileSize(fmt.filesizeApproxBytes);
    const isThisDownloading = downloadingId === fmt.id;
    const isAnotherDownloading = downloadingId !== null && !isThisDownloading;

    return (
      <div
        key={fmt.id}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-[12px] border-2 border-[var(--ink-border)] bg-[var(--bg-surface)]"
      >
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <Badge variant={fmt.type === 'audio' ? 'warning' : 'info'}>
            {fmt.qualityBadge}
          </Badge>
          <span className="text-[0.9375rem] font-bold text-[var(--text-primary)]">
            {fmt.label}
          </span>
          {fmt.hasWatermark && (
            <Badge variant="neutral">
              {isId ? 'Dengan Watermark' : 'With Watermark'}
            </Badge>
          )}
          {sizeText && (
            <span className="font-mono-data text-[0.8125rem] text-[var(--text-muted)]">
              {sizeText}
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto shrink-0">
          <Button
            type="button"
            variant={fmt.type === 'audio' ? 'secondary' : 'primary'}
            size="sm"
            leftIcon="bx-download"
            loading={isThisDownloading}
            loadingText={downloadProgressLabel}
            disabled={isAnotherDownloading}
            onClick={() => void handleDownload(fmt)}
            className="w-full sm:w-auto"
          >
            {isId ? `Unduh ${fmt.ext.toUpperCase()}` : `Download ${fmt.ext.toUpperCase()}`}
          </Button>

          {isThisDownloading && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon="bx-x"
              onClick={cancelActiveDownload}
              className="w-full sm:w-auto"
            >
              {isId ? 'Batal' : 'Cancel'}
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <ToolPageShell tool={tool}>
      <Card
        padding="md"
        style={{ backgroundColor: tool.theme.cardBg }}
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            label={isId ? `Tautan video ${shortName}` : `${shortName} video link`}
            type="url"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (urlError) setUrlError(undefined);
            }}
            placeholder={placeholderUrl}
            error={urlError}
            required
          />

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              leftIcon="bx-search-alt"
              loading={loading}
              loadingText={isId ? 'Mengambil pilihan kualitas...' : 'Fetching formats...'}
              style={{ backgroundColor: tool.theme.buttonBg }}
              className="w-full sm:w-auto"
            >
              {isId ? 'Ambil Info Video' : 'Fetch Video Info'}
            </Button>

            {(url || media) && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                leftIcon="bx-x"
                onClick={() => {
                  cancelActiveDownload();
                  lastInspectedUrlRef.current = '';
                  setUrl('');
                  setUrlError(undefined);
                  setInspectError(undefined);
                  setDownloadError(undefined);
                  setPreviewOpen(false);
                  setPreviewError(false);
                  setMedia(null);
                }}
                className="w-full sm:w-auto"
              >
                {isId ? 'Bersihkan' : 'Clear'}
              </Button>
            )}
          </div>
        </form>
      </Card>

      {inspectError && (
        <Alert
          variant="error"
          title={isId ? 'Gagal mengambil info video' : 'Could not fetch video info'}
        >
          <div className="space-y-3">
            <p className="m-0">{inspectError}</p>
            <Button
              variant="outline"
              size="sm"
              leftIcon="bx-refresh"
              onClick={() => void runInspect(url)}
              className="w-full sm:w-auto"
            >
              {isId ? 'Coba Lagi' : 'Try Again'}
            </Button>
          </div>
        </Alert>
      )}

      {loading && (
        <Card variant="ceramic" padding="md" className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <Skeleton className="w-full sm:w-48 h-28 rounded-[12px]" />
            <div className="flex-1 space-y-2.5">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-4 w-1/4" />
            </div>
          </div>
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </Card>
      )}

      {!loading && media && (
        <Card variant="ceramic" padding="md" className="space-y-5" aria-live="polite">
          {/* Metadata + Pratinjau Video interaktif */}
          <div className="space-y-4 pb-4 border-b-2 border-[var(--border-default)]">
            <div className="flex flex-col sm:flex-row gap-4">
              {!previewOpen && (
                <div className="relative w-full sm:w-52 aspect-video rounded-[12px] border-2 border-[var(--ink-border)] bg-[var(--bg-subtle)] overflow-hidden shrink-0 flex items-center justify-center">
                  {isSafeHttpThumbnail(media.thumbnailUrl) && !thumbFailed ? (
                    <img
                      src={media.thumbnailUrl}
                      alt={media.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() => setThumbFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <i className="bx bx-video text-[2rem] text-[var(--text-muted)]" aria-hidden="true" />
                  )}

                  {previewStreamUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewError(false);
                        setPreviewOpen(true);
                      }}
                      aria-label={isId ? 'Putar pratinjau video' : 'Play video preview'}
                      className="absolute inset-0 flex items-center justify-center bg-[#0f172a]/35 hover:bg-[#0f172a]/45 transition-colors"
                    >
                      <span className="inline-flex items-center justify-center w-12 h-12 rounded-full border-2 border-[var(--ink-border)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[2px_2px_0px_var(--ink-border)]">
                        <i className="bx bx-play text-[1.75rem] ml-0.5" aria-hidden="true" />
                      </span>
                    </button>
                  )}
                </div>
              )}

              <div className="min-w-0 space-y-2 flex-1">
                <h2 className="m-0 text-[1.0625rem] leading-snug break-words">
                  {media.title}
                </h2>
                <div className="flex flex-wrap items-center gap-2 text-[0.8125rem] text-[var(--text-secondary)]">
                  {media.author && (
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <i className="bx bx-user" aria-hidden="true" />
                      {media.author}
                    </span>
                  )}
                  {durationLabel && (
                    <Badge variant="neutral" icon="bx-time-five">
                      {durationLabel}
                    </Badge>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  {previewStreamUrl && (
                    <Button
                      type="button"
                      variant={previewOpen ? 'outline' : 'secondary'}
                      size="sm"
                      leftIcon={previewOpen ? 'bx-hide' : 'bx-play-circle'}
                      onClick={() => {
                        setPreviewError(false);
                        setPreviewOpen((open) => !open);
                      }}
                      className="w-full sm:w-auto"
                    >
                      {previewOpen
                        ? isId
                          ? 'Tutup Pratinjau'
                          : 'Hide Preview'
                        : isId
                          ? 'Putar Pratinjau'
                          : 'Play Preview'}
                    </Button>
                  )}
                </div>
                <p className="text-[0.8125rem] text-[var(--text-muted)] m-0">
                  {isId
                    ? 'Tautan unduh diperbarui otomatis jika sesi kedaluwarsa.'
                    : 'Download links refresh automatically if your session expires.'}
                </p>
              </div>
            </div>

            {previewOpen && previewStreamUrl && (
              <div className="max-w-lg mx-auto rounded-[12px] border-2 border-[var(--ink-border)] bg-black overflow-hidden">
                {previewError ? (
                  <div className="p-4 bg-[var(--bg-surface)] text-[0.875rem] text-[var(--text-secondary)] text-center">
                    {isId
                      ? 'Pratinjau video tidak dapat diputar di browser ini, tetapi file tetap bisa langsung diunduh.'
                      : 'Video preview could not play in this browser, but you can still download the file directly.'}
                  </div>
                ) : (
                  <video
                    key={previewStreamUrl}
                    controls
                    autoPlay
                    playsInline
                    preload="auto"
                    poster={isSafeHttpThumbnail(media.thumbnailUrl) ? media.thumbnailUrl : undefined}
                    src={previewStreamUrl}
                    onError={() => setPreviewError(true)}
                    aria-label={isId ? `Pratinjau video ${media.title}` : `Video preview for ${media.title}`}
                    className="block w-full max-h-[380px] bg-black"
                  />
                )}
              </div>
            )}
          </div>

          {downloadError && (
            <Alert
              variant="error"
              title={isId ? 'Gagal mengunduh file' : 'Download failed'}
            >
              {downloadError}
            </Alert>
          )}

          {videoFormats.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="m-0">{isId ? 'Video (MP4)' : 'Video (MP4)'}</h3>
              <div className="space-y-2.5">{videoFormats.map(renderFormatRow)}</div>
            </div>
          )}

          {audioFormats.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="m-0">{isId ? 'Audio (MP3)' : 'Audio (MP3)'}</h3>
              <div className="space-y-2.5">{audioFormats.map(renderFormatRow)}</div>
            </div>
          )}
        </Card>
      )}
    </ToolPageShell>
  );
}
