import { z } from 'zod';
import { AppError } from '../../errors/appError.js';

export const MAX_URL_LENGTH = 2048;
export const ALIAS_REGEX = /^[a-zA-Z0-9_-]{3,64}$/;

export const RESERVED_SLUGS: ReadonlySet<string> = new Set([
  'api',
  'r',
  'tools',
  'short-url',
  'tiktok',
  'youtube',
  'capcut',
  'remove-bg',
  'video-to-mp3',
  'upscale',
  'qr-code',
  'password',
  'about',
  'privacy',
  'health',
  'assets',
  'static',
  'favicon.ico',
  'robots.txt',
  'sitemap.xml',
  'admin',
  'login',
  'dashboard',
]);

export const createShortUrlBodySchema = z.object({
  originalUrl: z.string().trim().min(1, 'URL tujuan wajib diisi.'),
  customAlias: z
    .string()
    .optional()
    .transform((value) => {
      if (value === undefined) {
        return undefined;
      }
      const trimmed = value.trim();
      return trimmed.length > 0 ? trimmed : undefined;
    }),
});

export type CreateShortUrlBody = z.infer<typeof createShortUrlBodySchema>;

function isPrivateIpv4(host: string): boolean {
  const parts = host.split('.');
  if (parts.length !== 4) {
    return false;
  }

  const nums: number[] = [];
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) {
      return false;
    }
    const num = Number(part);
    if (num < 0 || num > 255) {
      return false;
    }
    nums.push(num);
  }

  const a = nums[0];
  const b = nums[1];
  if (a === undefined || b === undefined) {
    return false;
  }

  if (a === 0 || a === 10 || a === 127) {
    return true;
  }
  if (a === 100 && b >= 64 && b <= 127) {
    return true;
  }
  if (a === 169 && b === 254) {
    return true;
  }
  if (a === 172 && b >= 16 && b <= 31) {
    return true;
  }
  if (a === 192 && b === 168) {
    return true;
  }

  return false;
}

const CONTROL_CHAR_REGEX = /[\u0000-\u001F\u007F]/;

function parseIpv4MappedHex(mapped: string): string | null {
  const parts = mapped.split(':');
  if (parts.length !== 2) {
    return null;
  }
  const hi = Number.parseInt(parts[0] ?? '', 16);
  const lo = Number.parseInt(parts[1] ?? '', 16);
  if (
    !Number.isInteger(hi) ||
    !Number.isInteger(lo) ||
    hi < 0 ||
    hi > 0xffff ||
    lo < 0 ||
    lo > 0xffff
  ) {
    return null;
  }
  return `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
}

export function isPrivateOrLoopbackHost(rawHostname: string): boolean {
  const host = rawHostname
    .toLowerCase()
    .replace(/^\[|\]$/g, '')
    .replace(/\.+$/, '');

  if (
    host === '' ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local')
  ) {
    return true;
  }

  // IPv6 checks hanya berlaku jika hostname benar-benar berisi ':' (hindari false positive domain seperti fcm.googleapis.com)
  if (host.includes(':')) {
    if (
      host === '::1' ||
      host === '::' ||
      host.startsWith('fc') ||
      host.startsWith('fd') ||
      host.startsWith('fe8') ||
      host.startsWith('fe9') ||
      host.startsWith('fea') ||
      host.startsWith('feb')
    ) {
      return true;
    }

    if (host.startsWith('::ffff:')) {
      const mapped = host.slice('::ffff:'.length);
      if (isPrivateIpv4(mapped)) {
        return true;
      }
      const decodedIpv4 = parseIpv4MappedHex(mapped);
      if (decodedIpv4 && isPrivateIpv4(decodedIpv4)) {
        return true;
      }
    }

    return false;
  }

  return isPrivateIpv4(host);
}

export function extractBlockedHostnames(urls: string[]): ReadonlySet<string> {
  const hosts = new Set<string>();
  for (const raw of urls) {
    try {
      const parsed = new URL(raw);
      hosts.add(parsed.hostname.toLowerCase().replace(/\.+$/, ''));
    } catch {
      // Ignore malformed config URL (already validated by env.ts)
    }
  }
  return hosts;
}

export function validateOriginalUrl(
  rawUrl: string,
  blockedHostnames: ReadonlySet<string>,
): string {
  const trimmed = rawUrl.trim();
  if (
    trimmed.length === 0 ||
    trimmed.length > MAX_URL_LENGTH ||
    CONTROL_CHAR_REGEX.test(trimmed)
  ) {
    throw new AppError(
      422,
      'INVALID_URL',
      `URL tujuan tidak valid atau melebihi batas ${MAX_URL_LENGTH} karakter.`,
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new AppError(
      422,
      'INVALID_URL',
      'Format URL tidak valid. Pastikan diawali http:// atau https://.',
    );
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new AppError(
      422,
      'INVALID_URL',
      'Hanya protokol http:// dan https:// yang diizinkan.',
    );
  }

  if (parsed.username !== '' || parsed.password !== '') {
    throw new AppError(
      422,
      'INVALID_URL',
      'URL dengan kredensial tersemat (user:pass@host) tidak diizinkan.',
    );
  }

  const hostname = parsed.hostname.toLowerCase().replace(/\.+$/, '');
  if (!hostname || isPrivateOrLoopbackHost(hostname)) {
    throw new AppError(
      422,
      'INVALID_URL',
      'URL yang mengarah ke alamat lokal atau jaringan privat tidak diizinkan.',
    );
  }

  if (blockedHostnames.has(hostname)) {
    throw new AppError(
      422,
      'INVALID_URL',
      'Tidak dapat memperpendek URL yang mengarah ke domain KaryakuTools sendiri.',
    );
  }

  return parsed.toString();
}

export type AliasValidationResult =
  | { valid: true; code: string; normalizedCode: string }
  | { valid: false; code: string; normalizedCode: string; reason: 'INVALID_FORMAT' | 'RESERVED_ALIAS' };

export function validateAliasFormat(rawAlias: string): AliasValidationResult {
  const code = rawAlias.trim();
  const normalizedCode = code.toLowerCase();

  if (!ALIAS_REGEX.test(code)) {
    return { valid: false, code, normalizedCode, reason: 'INVALID_FORMAT' };
  }

  if (RESERVED_SLUGS.has(normalizedCode)) {
    return { valid: false, code, normalizedCode, reason: 'RESERVED_ALIAS' };
  }

  return { valid: true, code, normalizedCode };
}
