import { z } from 'zod';
import { AppError } from '../../errors/appError.js';
import {
  DOWNLOADER_PLATFORMS,
  type DownloadExtension,
  type DownloaderPlatform,
} from './downloader.types.js';

export const MAX_DOWNLOADER_URL_LENGTH = 2048;
export const MAX_MEDIA_DURATION_SECONDS = 7200; // Maksimal 2 jam sesuai API_CONTRACT.md
export const MAX_FILENAME_BASE_LENGTH = 80;

const CONTROL_CHAR_REGEX = /[\u0000-\u001F\u007F]/;
const WHITESPACE_REGEX = /\s/;
const SAFE_FORMAT_SELECTOR_REGEX = /^[a-zA-Z0-9_+[\]=<>/.,-]+$/;

/**
 * Exact hostname allowlist per platform sesuai Domain Invariant #7 di AGENTS.md.
 * Sengaja menggunakan exact-match (bukan .includes() atau regex longgar) agar
 * domain palsu seperti `youtube.com.evil.com` atau `?ref=tiktok.com` selalu ditolak.
 */
export const PLATFORM_HOST_ALLOWLIST: Record<DownloaderPlatform, ReadonlySet<string>> = {
  tiktok: new Set([
    'tiktok.com',
    'www.tiktok.com',
    'm.tiktok.com',
    'vm.tiktok.com',
    'vt.tiktok.com',
  ]),
  youtube: new Set([
    'youtube.com',
    'www.youtube.com',
    'm.youtube.com',
    'music.youtube.com',
    'youtu.be',
  ]),
  capcut: new Set([
    'capcut.com',
    'www.capcut.com',
    'capcut.net',
    'www.capcut.net',
  ]),
};

export const inspectDownloaderBodySchema = z.object({
  platform: z.enum(DOWNLOADER_PLATFORMS, {
    error: 'Platform harus salah satu dari: tiktok, youtube, atau capcut.',
  }),
  url: z.string().trim().min(1, 'URL video wajib diisi.'),
});

export type InspectDownloaderBody = z.infer<typeof inspectDownloaderBodySchema>;

function throwInvalidPlatformUrl(reason: string): never {
  throw new AppError(
    422,
    'INVALID_PLATFORM_URL',
    reason,
    [{ field: 'url', reason }],
  );
}

/**
 * Memvalidasi URL target terhadap protokol aman, anti-argument-injection,
 * dan allowlist hostname resmi platform yang dipilih.
 */
export function validatePlatformUrl(
  platform: DownloaderPlatform,
  rawUrl: string,
): string {
  const trimmed = rawUrl.trim();

  if (trimmed.length === 0) {
    throwInvalidPlatformUrl('URL video wajib diisi.');
  }

  if (trimmed.length > MAX_DOWNLOADER_URL_LENGTH) {
    throwInvalidPlatformUrl(
      `Panjang URL maksimal ${MAX_DOWNLOADER_URL_LENGTH} karakter.`,
    );
  }

  // Tolak karakter kontrol (\r, \n, \0) & whitespace mentah untuk mencegah injection
  if (CONTROL_CHAR_REGEX.test(trimmed) || WHITESPACE_REGEX.test(trimmed)) {
    throwInvalidPlatformUrl('URL mengandung karakter yang tidak diizinkan.');
  }

  // Defense-in-depth: tolak string yang diawali tanda hubung agar tidak pernah ditafsirkan sebagai flag CLI
  if (trimmed.startsWith('-')) {
    throwInvalidPlatformUrl('Format URL tidak valid.');
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throwInvalidPlatformUrl('Format URL tidak valid.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throwInvalidPlatformUrl('URL hanya boleh menggunakan protokol http:// atau https://.');
  }

  if (parsed.username !== '' || parsed.password !== '') {
    throwInvalidPlatformUrl('URL tidak boleh mengandung kredensial (username/password).');
  }

  // Blokir custom port (mis. :8080, :22) untuk mencegah port probing / SSRF
  if (parsed.port !== '') {
    throwInvalidPlatformUrl('URL media tidak boleh menggunakan port kustom.');
  }

  const hostname = parsed.hostname.toLowerCase();
  const allowedHosts = PLATFORM_HOST_ALLOWLIST[platform];

  if (!allowedHosts.has(hostname)) {
    throwInvalidPlatformUrl(
      `URL tidak cocok dengan domain resmi untuk platform ${platform}.`,
    );
  }

  if (parsed.pathname === '/' && parsed.search.length === 0) {
    throwInvalidPlatformUrl(
      `URL harus mengarah ke halaman video ${platform} yang spesifik, bukan halaman utama.`,
    );
  }

  return parsed.toString();
}

/**
 * Memvalidasi format selector (mis. `bestvideo[height<=1080]+bestaudio/best`)
 * sebelum diteruskan ke spawn yt-dlp agar bebas dari command/argument injection.
 */
export function validateFormatSelector(selector: string): string {
  const trimmed = selector.trim();

  if (
    trimmed.length === 0 ||
    trimmed.length > 128 ||
    trimmed.startsWith('-') ||
    CONTROL_CHAR_REGEX.test(trimmed) ||
    !SAFE_FORMAT_SELECTOR_REGEX.test(trimmed)
  ) {
    throw new AppError(
      422,
      'VALIDATION_ERROR',
      'Format selector media tidak valid.',
      [{ field: 'formatSelector', reason: 'Format selector mengandung karakter tidak aman.' }],
    );
  }

  return trimmed;
}

/**
 * Membersihkan judul media menjadi nama file aman untuk header HTTP
 * `Content-Disposition: attachment; filename="..."` lintas OS/browser.
 */
export function sanitizeDownloadFilename(
  rawTitle: string,
  ext: DownloadExtension,
): string {
  const withoutControls = rawTitle
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '') // buang diacritics agar ASCII-safe di header HTTP
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>:"/\\|?*]/g, ' ')
    .replace(/[^\x20-\x7E]/g, ' ') // hanya printable ASCII
    .replace(/\.{2,}/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const slugLike = withoutControls
    .replace(/[^a-zA-Z0-9 _-]+/g, '')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^[_.-]+|[_.-]+$/g, '')
    .slice(0, MAX_FILENAME_BASE_LENGTH)
    .replace(/^[_.-]+|[_.-]+$/g, '');

  const baseName = slugLike.length > 0 ? slugLike : 'karyakutools-media';
  return `${baseName}.${ext}`;
}
