import { createHmac, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { AppError } from '../../errors/appError.js';
import {
  DOWNLOAD_EXTENSIONS,
  DOWNLOAD_MODES,
  DOWNLOADER_PLATFORMS,
  type DownloadTokenPayload,
} from './downloader.types.js';
import {
  validateFormatSelector,
  validatePlatformUrl,
} from './downloader.validator.js';

export const DEFAULT_DOWNLOAD_TOKEN_TTL_SECONDS = 600; // 10 menit sesuai AGENTS.md

const tokenPayloadSchema = z.object({
  platform: z.enum(DOWNLOADER_PLATFORMS),
  url: z.string().min(1).max(2048),
  formatSelector: z.string().min(1).max(128),
  ext: z.enum(DOWNLOAD_EXTENSIONS),
  filename: z
    .string()
    .min(1)
    .max(120)
    .refine(
      (val) => !/[\r\n\0"/\\]/.test(val) && !val.includes('..'),
      'Filename tidak aman',
    ),
  mode: z.enum(DOWNLOAD_MODES),
  exp: z.number().int().positive(),
});

export type CreateDownloadTokenInput = Omit<DownloadTokenPayload, 'exp'>;

export interface DownloadTokenServiceOptions {
  secret: string;
  ttlSeconds?: number;
  now?: () => number;
}

export interface DownloadTokenService {
  sign(input: CreateDownloadTokenInput): string;
  verify(token: string): DownloadTokenPayload;
}

function throwInvalidToken(): never {
  throw new AppError(
    401,
    'INVALID_OR_EXPIRED_TOKEN',
    'Token unduhan tidak valid atau sudah kedaluwarsa. Silakan ambil ulang tautan video.',
  );
}

export function createDownloadTokenService(
  options: DownloadTokenServiceOptions,
): DownloadTokenService {
  if (!options.secret || options.secret.length < 16) {
    throw new Error('DownloadTokenService membutuhkan secret minimal 16 karakter.');
  }

  const secret = options.secret;
  const ttlSeconds = options.ttlSeconds ?? DEFAULT_DOWNLOAD_TOKEN_TTL_SECONDS;
  const now = options.now ?? (() => Date.now());

  if (!Number.isInteger(ttlSeconds) || ttlSeconds <= 0) {
    throw new Error('ttlSeconds harus bilangan bulat positif.');
  }

  function computeSignature(encodedPayload: string): Buffer {
    return createHmac('sha256', secret).update(encodedPayload).digest();
  }

  return {
    sign(input: CreateDownloadTokenInput): string {
      const normalizedUrl = validatePlatformUrl(input.platform, input.url);
      const safeFormatSelector = validateFormatSelector(input.formatSelector);

      const exp = Math.floor(now() / 1000) + ttlSeconds;
      const payload: DownloadTokenPayload = {
        platform: input.platform,
        url: normalizedUrl,
        formatSelector: safeFormatSelector,
        ext: input.ext,
        filename: input.filename,
        mode: input.mode,
        exp,
      };

      // Validasi struktur payload sebelum menandatangani
      const validated = tokenPayloadSchema.parse(payload);
      const encodedPayload = Buffer.from(JSON.stringify(validated), 'utf8').toString(
        'base64url',
      );
      const signature = computeSignature(encodedPayload).toString('base64url');

      return `${encodedPayload}.${signature}`;
    },

    verify(token: string): DownloadTokenPayload {
      if (typeof token !== 'string' || token.trim().length === 0) {
        throwInvalidToken();
      }

      const parts = token.split('.');
      if (parts.length !== 2) {
        throwInvalidToken();
      }

      const [encodedPayload, providedSignature] = parts;
      if (!encodedPayload || !providedSignature) {
        throwInvalidToken();
      }

      const expectedSigBuffer = computeSignature(encodedPayload);
      const providedSigBuffer = Buffer.from(providedSignature, 'base64url');

      // Cek panjang buffer dulu karena timingSafeEqual melempar error jika ukuran berbeda
      if (
        providedSigBuffer.length !== expectedSigBuffer.length ||
        !timingSafeEqual(expectedSigBuffer, providedSigBuffer)
      ) {
        throwInvalidToken();
      }

      let rawDecoded: unknown;
      try {
        const jsonString = Buffer.from(encodedPayload, 'base64url').toString('utf8');
        rawDecoded = JSON.parse(jsonString);
      } catch {
        throwInvalidToken();
      }

      const parsedResult = tokenPayloadSchema.safeParse(rawDecoded);
      if (!parsedResult.success) {
        throwInvalidToken();
      }

      const payload = parsedResult.data;
      const nowSeconds = Math.floor(now() / 1000);
      if (payload.exp <= nowSeconds) {
        throwInvalidToken();
      }

      // Defense-in-depth: pastikan URL & selector di dalam token tetap memenuhi allowlist
      try {
        validatePlatformUrl(payload.platform, payload.url);
        validateFormatSelector(payload.formatSelector);
      } catch {
        throwInvalidToken();
      }

      return payload;
    },
  };
}
