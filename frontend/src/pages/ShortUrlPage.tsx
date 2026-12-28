import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ToolPageShell } from '../components/tools/ToolPageShell';
import { Alert, Badge, Button, Card, CopyButton, Input } from '../components/ui';
import { TOOLS_CATALOG } from '../data/toolsCatalog';
import { useDebounce } from '../hooks/useDebounce';
import { useLanguage } from '../i18n';
import {
  ApiClientError,
  apiClient,
  formatApiErrorMessage,
  getShortDomainDisplay,
  type AliasCheckResult,
  type ShortUrlRecord,
} from '../lib/apiClient';

const SHORT_URL_TOOL = TOOLS_CATALOG.find((item) => item.id === 'short-url')!;
const ALIAS_PATTERN = /^[a-zA-Z0-9_-]{3,64}$/;

type AliasStatusState =
  | { state: 'idle' }
  | { state: 'checking' }
  | { state: 'available'; code: string }
  | { state: 'unavailable'; reason: AliasCheckResult['reason'] }
  | { state: 'error'; message: string };

function isValidHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function ShortUrlPage() {
  const { language } = useLanguage();
  const [searchParams] = useSearchParams();
  const rawNotFound = searchParams.get('notFound');
  const notFoundCode = rawNotFound ? rawNotFound.trim().slice(0, 64) : null;

  const [originalUrl, setOriginalUrl] = useState('');
  const [customAlias, setCustomAlias] = useState('');
  const [urlError, setUrlError] = useState<string | undefined>();
  const [aliasError, setAliasError] = useState<string | undefined>();
  const [submitError, setSubmitError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ShortUrlRecord | null>(null);
  const [aliasStatus, setAliasStatus] = useState<AliasStatusState>({ state: 'idle' });

  const trimmedAlias = customAlias.trim();
  const debouncedAlias = useDebounce(trimmedAlias, 350);
  const shortDomain = getShortDomainDisplay();

  const isId = language === 'id';

  useEffect(() => {
    if (!debouncedAlias) {
      setAliasStatus({ state: 'idle' });
      return;
    }

    if (!ALIAS_PATTERN.test(debouncedAlias)) {
      setAliasStatus({ state: 'unavailable', reason: 'INVALID_FORMAT' });
      return;
    }

    const controller = new AbortController();
    setAliasStatus({ state: 'checking' });

    apiClient
      .checkShortAlias(debouncedAlias, controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        if (res.available) {
          setAliasStatus({ state: 'available', code: res.code });
        } else {
          setAliasStatus({ state: 'unavailable', reason: res.reason });
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setAliasStatus({
          state: 'error',
          message: formatApiErrorMessage(err, language),
        });
      });

    return () => controller.abort();
  }, [debouncedAlias, language]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setUrlError(undefined);
    setAliasError(undefined);
    setSubmitError(undefined);

    const cleanUrl = originalUrl.trim();
    if (!cleanUrl) {
      setUrlError(
        isId
          ? 'Masukkan tautan tujuan terlebih dahulu.'
          : 'Please enter the destination URL first.',
      );
      return;
    }
    if (!isValidHttpUrl(cleanUrl)) {
      setUrlError(
        isId
          ? 'Tautan harus valid dan diawali dengan http:// atau https://.'
          : 'URL must be valid and start with http:// or https://.',
      );
      return;
    }

    if (trimmedAlias && !ALIAS_PATTERN.test(trimmedAlias)) {
      setAliasError(
        isId
          ? 'Nama pendek harus 3 sampai 64 karakter (huruf, angka, _ atau -).'
          : 'Alias must be 3 to 64 characters (letters, numbers, _ or -).',
      );
      return;
    }

    setSubmitting(true);
    try {
      const created = await apiClient.createShortUrl({
        originalUrl: cleanUrl,
        ...(trimmedAlias ? { customAlias: trimmedAlias } : {}),
      });
      setResult(created);
      setCustomAlias('');
      setAliasStatus({ state: 'idle' });
    } catch (err) {
      const friendly = formatApiErrorMessage(err, language);
      if (err instanceof ApiClientError) {
        if (
          err.errorCode === 'ALIAS_ALREADY_TAKEN' ||
          err.errorCode === 'INVALID_ALIAS' ||
          err.errorCode === 'RESERVED_ALIAS'
        ) {
          setAliasError(friendly);
        } else if (err.errorCode === 'INVALID_URL') {
          setUrlError(friendly);
        } else {
          setSubmitError(friendly);
        }
      } else {
        setSubmitError(friendly);
      }
    } finally {
      setSubmitting(false);
    }
  }

  function renderAliasStatusBadge() {
    if (!trimmedAlias || aliasStatus.state === 'idle') return null;

    if (aliasStatus.state === 'checking') {
      return (
        <Badge variant="info" icon="bx-loader-alt">
          {isId ? 'Memeriksa ketersediaan...' : 'Checking availability...'}
        </Badge>
      );
    }
    if (aliasStatus.state === 'available') {
      return (
        <Badge variant="success" icon="bx-check-circle">
          {isId ? 'Nama tersedia' : 'Alias available'}
        </Badge>
      );
    }
    if (aliasStatus.state === 'unavailable') {
      const labelMap: Record<NonNullable<AliasCheckResult['reason']>, string> = {
        ALREADY_TAKEN: isId ? 'Sudah dipakai orang lain' : 'Already taken',
        RESERVED_ALIAS: isId ? 'Kata sistem dilindungi' : 'Reserved system word',
        INVALID_FORMAT: isId
          ? 'Minimal 3 karakter (huruf, angka, _, -)'
          : 'Min 3 chars (letters, numbers, _, -)',
      };
      return (
        <Badge variant="error" icon="bx-x-circle">
          {aliasStatus.reason ? labelMap[aliasStatus.reason] : isId ? 'Tidak tersedia' : 'Unavailable'}
        </Badge>
      );
    }
    return (
      <Badge variant="warning" icon="bx-error">
        {isId ? 'Belum dapat mengecek saat ini' : 'Could not check right now'}
      </Badge>
    );
  }

  return (
    <ToolPageShell tool={SHORT_URL_TOOL}>
      {notFoundCode && (
        <Alert
          variant="warning"
          title={isId ? 'Tautan pendek tidak ditemukan' : 'Short link not found'}
        >
          {isId
            ? `Tautan "${notFoundCode}" tidak tersedia atau sudah tidak aktif. Anda dapat membuat tautan pendek baru di bawah ini.`
            : `The link "${notFoundCode}" does not exist or is no longer active. You can create a new short link below.`}
        </Alert>
      )}

      <Card variant="sky" padding="md">
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            label={isId ? 'Tautan panjang tujuan' : 'Long destination URL'}
            type="url"
            value={originalUrl}
            onChange={(e) => {
              setOriginalUrl(e.target.value);
              if (urlError) setUrlError(undefined);
            }}
            placeholder="https://example.com/dokumen-panjang-anda"
            error={urlError}
            required
          />

          <div className="space-y-2">
            <Input
              label={
                isId
                  ? 'Nama pendek pilihan sendiri (opsional)'
                  : 'Custom short alias (optional)'
              }
              prefix={`${shortDomain}/`}
              value={customAlias}
              onChange={(e) => {
                setCustomAlias(e.target.value);
                if (aliasError) setAliasError(undefined);
              }}
              placeholder={isId ? 'misalnya: catatan_kuliah' : 'e.g. my_portfolio'}
              hint={
                isId
                  ? 'Kosongkan untuk membuat kode acak 7 karakter otomatis. Nama pendek yang sudah dibuat tidak bisa diubah.'
                  : 'Leave empty to generate a random 7-character code automatically. Created aliases cannot be overwritten.'
              }
              error={aliasError}
              mono
            />

            <div className="min-h-7 flex items-center" aria-live="polite">
              {renderAliasStatusBadge()}
            </div>
          </div>

          {submitError && (
            <Alert variant="error" title={isId ? 'Gagal membuat tautan' : 'Could not shorten link'}>
              {submitError}
            </Alert>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              leftIcon="bx-link"
              loading={submitting}
              loadingText={isId ? 'Membuat tautan...' : 'Shortening...'}
              className="w-full sm:w-auto"
            >
              {isId ? 'Perpendek Tautan' : 'Shorten Link'}
            </Button>

            {(originalUrl || customAlias || result) && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                leftIcon="bx-refresh"
                onClick={() => {
                  setOriginalUrl('');
                  setCustomAlias('');
                  setUrlError(undefined);
                  setAliasError(undefined);
                  setSubmitError(undefined);
                  setResult(null);
                  setAliasStatus({ state: 'idle' });
                }}
                className="w-full sm:w-auto"
              >
                {isId ? 'Buat Baru' : 'Reset'}
              </Button>
            )}
          </div>
        </form>
      </Card>

      {result && isValidHttpUrl(result.shortUrl) && (
        <Card variant="mint" padding="md" className="space-y-4" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="m-0">
              {isId ? 'Tautan Pendek Siap Dipakai' : 'Your Short Link Is Ready'}
            </h2>
            <Badge variant="success" icon="bx-check-circle">
              {result.isCustomAlias
                ? isId
                  ? 'Alias Custom'
                  : 'Custom Alias'
                : isId
                  ? 'Kode Otomatis'
                  : 'Auto Code'}
            </Badge>
          </div>

          <div className="kt-field p-3.5 bg-[var(--bg-surface)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <a
                href={result.shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-data text-[1rem] sm:text-[1.125rem] font-bold text-[#1d4ed8] break-all hover:underline"
              >
                {result.shortUrl}
              </a>
              <p className="text-[0.8125rem] text-[var(--text-muted)] m-0 break-all">
                {isId ? 'Tujuan:' : 'Target:'} {result.originalUrl}
              </p>
            </div>

            <CopyButton
              text={result.shortUrl}
              label={isId ? 'Salin Tautan' : 'Copy Link'}
              copiedLabel={isId ? 'Tersalin' : 'Copied'}
              className="w-full sm:w-auto shrink-0"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <a
              href={result.shortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="no-underline w-full sm:w-auto"
            >
              <Button
                variant="outline"
                size="sm"
                leftIcon="bx-link-external"
                className="w-full sm:w-auto"
              >
                {isId ? 'Buka Tautan' : 'Open Link'}
              </Button>
            </a>

            <Link
              to={`/qr-code?text=${encodeURIComponent(result.shortUrl)}`}
              className="no-underline w-full sm:w-auto"
            >
              <Button
                variant="success"
                size="sm"
                leftIcon="bx-qr"
                className="w-full sm:w-auto"
              >
                {isId ? 'Buat QR Code' : 'Create QR Code'}
              </Button>
            </Link>
          </div>
        </Card>
      )}
    </ToolPageShell>
  );
}
