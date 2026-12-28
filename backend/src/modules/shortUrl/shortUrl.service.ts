import { randomBytes } from 'node:crypto';
import { AppError } from '../../errors/appError.js';
import { isDuplicateKeyError, type IShortUrlRepository } from './shortUrl.repository.js';
import {
  ALIAS_REGEX,
  RESERVED_SLUGS,
  validateAliasFormat,
  validateOriginalUrl,
} from './shortUrl.validator.js';

const RANDOM_CODE_ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';
const RANDOM_CODE_LENGTH = 7;
const MAX_COLLISION_RETRIES = 5;

export function generateRandomCode(
  length = RANDOM_CODE_LENGTH,
  getRandomBytes: (size: number) => Uint8Array = randomBytes,
): string {
  const alphabetLen = RANDOM_CODE_ALPHABET.length; // 36
  // Rejection sampling threshold: 252 = 7 * 36 (eliminates modulo bias)
  const maxValidByte = Math.floor(256 / alphabetLen) * alphabetLen;
  let result = '';

  while (result.length < length) {
    const chunk = getRandomBytes(length * 2);
    for (const byte of chunk) {
      if (byte < maxValidByte) {
        const char = RANDOM_CODE_ALPHABET[byte % alphabetLen];
        if (char !== undefined) {
          result += char;
          if (result.length === length) {
            break;
          }
        }
      }
    }
  }

  return result;
}

export interface CreateShortUrlResult {
  code: string;
  normalizedCode: string;
  shortUrl: string;
  originalUrl: string;
  isCustomAlias: boolean;
  createdAt: string;
}

export type AliasUnavailableReason = 'ALREADY_TAKEN' | 'RESERVED_ALIAS' | 'INVALID_FORMAT';

export interface AliasCheckResult {
  code: string;
  normalizedCode: string;
  available: boolean;
  reason: AliasUnavailableReason | null;
}

export interface ShortUrlServiceOptions {
  repository: IShortUrlRepository;
  shortBaseUrl: string;
  blockedHostnames: ReadonlySet<string>;
  generateCode?: () => string;
  now?: () => Date;
}

export function createShortUrlService(options: ShortUrlServiceOptions) {
  const baseUrl = options.shortBaseUrl.replace(/\/+$/, '');
  const generateCode = options.generateCode ?? (() => generateRandomCode(RANDOM_CODE_LENGTH));
  const now = options.now ?? (() => new Date());

  return {
    async create(input: {
      originalUrl: string;
      customAlias?: string;
    }): Promise<CreateShortUrlResult> {
      const safeUrl = validateOriginalUrl(input.originalUrl, options.blockedHostnames);

      if (input.customAlias !== undefined) {
        const aliasCheck = validateAliasFormat(input.customAlias);
        if (!aliasCheck.valid) {
          if (aliasCheck.reason === 'RESERVED_ALIAS') {
            throw new AppError(
              422,
              'RESERVED_ALIAS',
              `Alias '${aliasCheck.code}' merupakan kata sistem yang tidak dapat digunakan.`,
            );
          }
          throw new AppError(
            422,
            'INVALID_ALIAS',
            'Custom alias harus 3–64 karakter dan hanya boleh berisi huruf, angka, garis bawah (_), atau tanda hubung (-).',
          );
        }

        try {
          const record = await options.repository.create({
            code: aliasCheck.code,
            normalizedCode: aliasCheck.normalizedCode,
            originalUrl: safeUrl,
            isCustomAlias: true,
          });

          return {
            code: record.code,
            normalizedCode: record.normalizedCode,
            shortUrl: `${baseUrl}/${record.code}`,
            originalUrl: record.originalUrl,
            isCustomAlias: record.isCustomAlias,
            createdAt: record.createdAt.toISOString(),
          };
        } catch (err) {
          if (isDuplicateKeyError(err)) {
            throw new AppError(
              409,
              'ALIAS_ALREADY_TAKEN',
              `Custom alias '${aliasCheck.code}' sudah digunakan. Silakan pilih nama lain.`,
            );
          }
          throw err;
        }
      }

      for (let attempt = 0; attempt < MAX_COLLISION_RETRIES; attempt += 1) {
        const code = generateCode();
        const normalizedCode = code.toLowerCase();

        if (RESERVED_SLUGS.has(normalizedCode)) {
          continue;
        }

        try {
          const record = await options.repository.create({
            code,
            normalizedCode,
            originalUrl: safeUrl,
            isCustomAlias: false,
          });

          return {
            code: record.code,
            normalizedCode: record.normalizedCode,
            shortUrl: `${baseUrl}/${record.code}`,
            originalUrl: record.originalUrl,
            isCustomAlias: record.isCustomAlias,
            createdAt: record.createdAt.toISOString(),
          };
        } catch (err) {
          if (isDuplicateKeyError(err)) {
            continue;
          }
          throw err;
        }
      }

      throw new AppError(
        500,
        'INTERNAL_SERVER_ERROR',
        'Gagal menghasilkan kode pendek unik. Silakan coba lagi.',
      );
    },

    async checkAvailability(rawCode: string): Promise<AliasCheckResult> {
      const validation = validateAliasFormat(rawCode);
      if (!validation.valid) {
        return {
          code: validation.code,
          normalizedCode: validation.normalizedCode,
          available: false,
          reason: validation.reason,
        };
      }

      const exists = await options.repository.existsByNormalizedCode(validation.normalizedCode);
      return {
        code: validation.code,
        normalizedCode: validation.normalizedCode,
        available: !exists,
        reason: exists ? 'ALREADY_TAKEN' : null,
      };
    },

    async resolveRedirect(rawCode: string): Promise<string> {
      const code = rawCode.trim();
      if (!ALIAS_REGEX.test(code)) {
        throw new AppError(404, 'SHORT_URL_NOT_FOUND', 'Short URL tidak ditemukan.');
      }

      const target = await options.repository.findRedirectTarget(code.toLowerCase());
      if (!target || !target.isActive) {
        throw new AppError(404, 'SHORT_URL_NOT_FOUND', 'Short URL tidak ditemukan.');
      }

      if (target.expiresAt !== null && target.expiresAt.getTime() <= now().getTime()) {
        throw new AppError(404, 'SHORT_URL_NOT_FOUND', 'Short URL sudah kedaluwarsa.');
      }

      if (
        !target.originalUrl.startsWith('http://') &&
        !target.originalUrl.startsWith('https://')
      ) {
        throw new AppError(404, 'SHORT_URL_NOT_FOUND', 'Short URL tidak valid.');
      }

      return target.originalUrl;
    },
  };
}

export type ShortUrlService = ReturnType<typeof createShortUrlService>;
