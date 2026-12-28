import { useState, type FormEvent } from 'react';
import type { ToolCatalogItem } from '../../../data/toolsCatalog';
import { useLanguage } from '../../../i18n';
import {
  apiClient,
  buildDownloadStreamUrl,
  formatApiErrorMessage,
  type DownloaderFormatItem,
  type DownloaderInspectResult,
  type DownloaderPlatform,
} from '../../../lib/apiClient';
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

  async function runInspect(targetUrl: string) {
    setUrlError(undefined);
    setInspectError(undefined);
    setThumbFailed(false);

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

  function renderFormatRow(fmt: DownloaderFormatItem) {
    const sizeText = formatFileSize(fmt.filesizeApproxBytes);
    const downloadHref = buildDownloadStreamUrl(fmt.downloadToken);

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

        <a
          href={downloadHref}
          download
          rel="noopener noreferrer"
          className="no-underline w-full sm:w-auto shrink-0"
        >
          <Button
            variant={fmt.type === 'audio' ? 'secondary' : 'primary'}
            size="sm"
            leftIcon="bx-download"
            className="w-full sm:w-auto"
          >
            {isId ? `Unduh ${fmt.ext.toUpperCase()}` : `Download ${fmt.ext.toUpperCase()}`}
          </Button>
        </a>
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
                  setUrl('');
                  setUrlError(undefined);
                  setInspectError(undefined);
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
          {/* Metadata preview (fixed aspect ratio to avoid layout shift) */}
          <div className="flex flex-col sm:flex-row gap-4 pb-4 border-b-2 border-[var(--border-default)]">
            <div className="w-full sm:w-52 aspect-video rounded-[12px] border-2 border-[var(--ink-border)] bg-[var(--bg-subtle)] overflow-hidden shrink-0 flex items-center justify-center">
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
            </div>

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
              <p className="text-[0.8125rem] text-[var(--text-muted)] m-0">
                {isId
                  ? 'Tautan unduh aktif selama 10 menit. Jika kedaluwarsa, klik Ambil Info Video ulang.'
                  : 'Download links stay active for 10 minutes. If expired, click Fetch Video Info again.'}
              </p>
            </div>
          </div>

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
