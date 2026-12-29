import type { Language } from '../i18n';

export type DownloaderPlatform = 'tiktok' | 'capcut';

export interface ApiSuccessEnvelope<T> {
  code: number;
  status: 'success';
  message: string;
  data: T;
}

export interface ApiErrorDetail {
  field?: string;
  reason: string;
}

export interface ApiErrorEnvelope {
  code: number;
  status: 'error';
  errorCode: string;
  message: string;
  details?: ApiErrorDetail[];
}

export interface ShortUrlRecord {
  code: string;
  normalizedCode: string;
  shortUrl: string;
  originalUrl: string;
  isCustomAlias: boolean;
  createdAt: string;
}

export interface AliasCheckResult {
  code: string;
  normalizedCode: string;
  available: boolean;
  reason: 'ALREADY_TAKEN' | 'RESERVED_ALIAS' | 'INVALID_FORMAT' | null;
}

export interface DownloaderFormatItem {
  id: string;
  label: string;
  qualityBadge: string;
  type: 'video' | 'audio';
  ext: 'mp4' | 'mp3';
  hasWatermark: boolean;
  resolution: string | null;
  filesizeApproxBytes: number | null;
  downloadToken: string;
}

export interface DownloaderInspectResult {
  platform: DownloaderPlatform;
  title: string;
  author: string;
  durationSeconds: number | null;
  thumbnailUrl: string | null;
  formats: DownloaderFormatItem[];
}

export interface HealthData {
  service: string;
  uptimeSeconds: number;
  database: 'connected' | 'disconnected';
  engines: {
    ytDlp: { available: boolean; version: string | null };
    ffmpeg: { available: boolean; version: string | null };
  };
}

export class ApiClientError extends Error {
  readonly statusCode: number;
  readonly errorCode: string;
  readonly details?: ApiErrorDetail[];
  readonly retryAfterSeconds?: number;

  constructor(params: {
    statusCode: number;
    errorCode: string;
    message: string;
    details?: ApiErrorDetail[];
    retryAfterSeconds?: number;
  }) {
    super(params.message);
    this.name = 'ApiClientError';
    this.statusCode = params.statusCode;
    this.errorCode = params.errorCode;
    this.details = params.details;
    this.retryAfterSeconds = params.retryAfterSeconds;
  }
}

function getApiBaseUrl(): string {
  const raw = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';
  return raw.trim().replace(/\/+$/, '');
}

export function getShortDomainDisplay(): string {
  const raw = (import.meta.env.VITE_SHORT_DOMAIN_DISPLAY as string | undefined) ?? '';
  const cleaned = raw.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  if (cleaned) return cleaned;
  if (typeof window !== 'undefined' && window.location?.host) {
    return `${window.location.host}/r`;
  }
  return 'tools.karyaku.art/r';
}

export function buildApiUrl(path: string): string {
  const base = getApiBaseUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

export function buildDownloadStreamUrl(
  downloadToken: string,
  options?: { inline?: boolean },
): string {
  const inlineSuffix = options?.inline ? '&inline=1' : '';
  return buildApiUrl(
    `/api/v1/downloader/download?token=${encodeURIComponent(downloadToken)}${inlineSuffix}`,
  );
}

const FRIENDLY_ERROR_MESSAGES: Record<string, Record<Language, string>> = {
  INVALID_JSON: {
    id: 'Data yang dikirim tidak valid. Periksa kembali isian Anda.',
    en: 'The submitted data is invalid. Please check your input.',
  },
  MISSING_DOWNLOAD_TOKEN: {
    id: 'Tautan unduhan tidak lengkap. Silakan ambil info video ulang.',
    en: 'Download link is incomplete. Please inspect the video again.',
  },
  INVALID_OR_EXPIRED_TOKEN: {
    id: 'Sesi unduh sudah kedaluwarsa (lebih dari 10 menit). Klik tombol Ambil Info Video untuk memperbarui.',
    en: 'Your download session expired after 10 minutes. Click Fetch Video Info again to refresh.',
  },
  SHORT_URL_NOT_FOUND: {
    id: 'Tautan pendek tersebut tidak ditemukan atau sudah tidak aktif.',
    en: 'That short link was not found or is no longer active.',
  },
  MEDIA_NOT_FOUND: {
    id: 'Video tidak ditemukan, bersifat privat, sudah dihapus, atau dibatasi wilayah oleh platform.',
    en: 'Video was not found, is private, removed, or region-restricted by the platform.',
  },
  ALIAS_ALREADY_TAKEN: {
    id: 'Nama pendek ini sudah dipakai orang lain. Silakan coba kombinasi lain.',
    en: 'This custom alias is already taken. Please try another name.',
  },
  PAYLOAD_TOO_LARGE: {
    id: 'Teks yang dikirim terlalu panjang. Mohon persingkat tautan Anda.',
    en: 'The submitted input is too large. Please shorten your request.',
  },
  VALIDATION_ERROR: {
    id: 'Beberapa isian belum sesuai format. Periksa kembali kolom yang ditandai.',
    en: 'Some fields are not in the expected format. Please review your input.',
  },
  INVALID_URL: {
    id: 'Alamat tautan tidak valid atau tidak diizinkan. Pastikan diawali http:// atau https://.',
    en: 'Invalid or blocked URL. Make sure it starts with http:// or https://.',
  },
  INVALID_ALIAS: {
    id: 'Nama pendek harus 3 sampai 64 karakter (hanya huruf, angka, _ dan -).',
    en: 'Custom alias must be 3 to 64 characters (letters, numbers, _ and - only).',
  },
  RESERVED_ALIAS: {
    id: 'Nama pendek ini digunakan oleh sistem KaryakuTools. Pilih nama lain.',
    en: 'This alias is reserved by KaryakuTools. Please choose another name.',
  },
  INVALID_PLATFORM_URL: {
    id: 'Tautan tidak cocok dengan platform yang dipilih. Pastikan alamatnya benar.',
    en: 'This link does not match the selected platform. Please double-check the URL.',
  },
  UNSUPPORTED_MEDIA_TYPE: {
    id: 'Siaran langsung aktif atau video berdurasi lebih dari 2 jam belum didukung.',
    en: 'Active livestreams or videos longer than 2 hours are not supported.',
  },
  RATE_LIMIT_EXCEEDED: {
    id: 'Permintaan terlalu cepat. Tunggu sebentar sebelum mencoba lagi.',
    en: 'Too many requests in a short time. Please wait a moment and try again.',
  },
  UPSTREAM_EXTRACTION_FAILED: {
    id: 'Gagal membaca video dari platform sumber saat ini. Coba lagi beberapa saat lagi.',
    en: 'Could not read video details from the source platform right now. Please try again shortly.',
  },
  UPSTREAM_STREAM_FAILED: {
    id: 'Unduhan terputus saat mengambil media dari sumber. Silakan coba lagi.',
    en: 'Download interrupted while fetching media from source. Please try again.',
  },
  DOWNLOADER_ENGINE_UNAVAILABLE: {
    id: 'Layanan pengunduh video belum aktif di server saat ini.',
    en: 'The video download service is currently unavailable on this server.',
  },
  SERVER_BUSY: {
    id: 'Antrean unduhan sedang penuh. Tunggu beberapa detik lalu coba lagi.',
    en: 'Download queue is busy right now. Wait a few seconds and try again.',
  },
  NETWORK_ERROR: {
    id: 'Tidak dapat terhubung ke server KaryakuTools. Periksa koneksi internet atau pastikan server aktif.',
    en: 'Could not reach the KaryakuTools server. Check your internet connection or server status.',
  },
  TIMEOUT: {
    id: 'Waktu tunggu habis saat memproses permintaan. Silakan coba lagi.',
    en: 'The request timed out. Please try again.',
  },
  SERVER_ERROR: {
    id: 'Server sedang tidak dapat dijangkau atau mengalami gangguan sementara. Pastikan server aktif lalu coba lagi.',
    en: 'The server is temporarily unreachable. Please make sure the server is running and try again.',
  },
};

const DEFAULT_NETWORK_ERROR: Record<Language, string> = {
  id: 'Tidak dapat terhubung ke server KaryakuTools. Periksa koneksi internet atau pastikan server aktif.',
  en: 'Could not reach the KaryakuTools server. Check your internet connection or server status.',
};

const DEFAULT_TIMEOUT_ERROR: Record<Language, string> = {
  id: 'Waktu tunggu habis saat memproses permintaan. Silakan coba lagi.',
  en: 'The request timed out. Please try again.',
};

export function formatApiErrorMessage(err: unknown, language: Language): string {
  if (err instanceof ApiClientError) {
    const mapped = FRIENDLY_ERROR_MESSAGES[err.errorCode]?.[language];
    if (mapped) {
      if (err.errorCode === 'RATE_LIMIT_EXCEEDED' && err.retryAfterSeconds) {
        return language === 'id'
          ? `${mapped} (Coba lagi dalam ${err.retryAfterSeconds} detik).`
          : `${mapped} (Try again in ${err.retryAfterSeconds}s).`;
      }
      return mapped;
    }
    return err.message || DEFAULT_NETWORK_ERROR[language];
  }
  if (err instanceof DOMException && err.name === 'AbortError') {
    return DEFAULT_TIMEOUT_ERROR[language];
  }
  return DEFAULT_NETWORK_ERROR[language];
}

async function requestJson<T>(
  path: string,
  options: RequestInit & { timeoutMs?: number } = {},
): Promise<T> {
  const { timeoutMs = 20000, signal: externalSignal, headers, ...rest } = options;
  const controller = new AbortController();
  let timedOut = false;

  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      window.clearTimeout(timer);
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  try {
    const response = await fetch(buildApiUrl(path), {
      ...rest,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(rest.body ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
    });

    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok) {
      const retryHeader = response.headers.get('Retry-After');
      const retryAfterSeconds = retryHeader ? Number.parseInt(retryHeader, 10) : undefined;
      const errBody = payload as Partial<ApiErrorEnvelope> | null;
      throw new ApiClientError({
        statusCode: response.status,
        errorCode: errBody?.errorCode ?? (response.status === 429 ? 'RATE_LIMIT_EXCEEDED' : 'SERVER_ERROR'),
        message: errBody?.message ?? `HTTP ${response.status}`,
        details: errBody?.details,
        retryAfterSeconds: Number.isFinite(retryAfterSeconds) ? retryAfterSeconds : undefined,
      });
    }

    const okBody = payload as ApiSuccessEnvelope<T> | null;
    if (!okBody || okBody.status !== 'success') {
      throw new ApiClientError({
        statusCode: response.status,
        errorCode: 'INVALID_RESPONSE',
        message: 'Unexpected server response',
      });
    }

    return okBody.data;
  } catch (err) {
    if (err instanceof ApiClientError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      if (timedOut) {
        throw new ApiClientError({
          statusCode: 408,
          errorCode: 'TIMEOUT',
          message: 'Request timed out',
        });
      }
      throw err;
    }
    throw new ApiClientError({
      statusCode: 0,
      errorCode: 'NETWORK_ERROR',
      message: 'Network error',
    });
  } finally {
    window.clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export const apiClient = {
  getHealth(signal?: AbortSignal): Promise<HealthData> {
    return requestJson<HealthData>('/api/v1/health', { method: 'GET', signal });
  },

  checkShortAlias(code: string, signal?: AbortSignal): Promise<AliasCheckResult> {
    return requestJson<AliasCheckResult>(
      `/api/v1/short-urls/check/${encodeURIComponent(code)}`,
      { method: 'GET', signal, timeoutMs: 8000 },
    );
  },

  createShortUrl(
    payload: { originalUrl: string; customAlias?: string },
    signal?: AbortSignal,
  ): Promise<ShortUrlRecord> {
    return requestJson<ShortUrlRecord>('/api/v1/short-urls', {
      method: 'POST',
      body: JSON.stringify(payload),
      signal,
      timeoutMs: 12000,
    });
  },

  inspectMedia(
    payload: { platform: DownloaderPlatform; url: string },
    signal?: AbortSignal,
  ): Promise<DownloaderInspectResult> {
    return requestJson<DownloaderInspectResult>('/api/v1/downloader/inspect', {
      method: 'POST',
      body: JSON.stringify(payload),
      signal,
      timeoutMs: 35000,
    });
  },
};
