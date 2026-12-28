import { describe, expect, it } from 'vitest';
import { AppError } from '../../errors/appError.js';
import type {
  CreateShortUrlInput,
  IShortUrlRepository,
  RedirectTarget,
  ShortUrlRecord,
} from './shortUrl.repository.js';
import { createShortUrlService, generateRandomCode } from './shortUrl.service.js';

class InMemoryShortUrlRepository implements IShortUrlRepository {
  private readonly store = new Map<string, ShortUrlRecord>();

  async create(input: CreateShortUrlInput): Promise<ShortUrlRecord> {
    if (this.store.has(input.normalizedCode)) {
      throw { code: 11000, message: 'E11000 duplicate key error' };
    }
    const record: ShortUrlRecord = {
      code: input.code,
      normalizedCode: input.normalizedCode,
      originalUrl: input.originalUrl,
      isCustomAlias: input.isCustomAlias,
      isActive: true,
      expiresAt: input.expiresAt ?? null,
      createdAt: new Date('2026-12-28T08:00:00.000Z'),
    };
    this.store.set(record.normalizedCode, record);
    return record;
  }

  async existsByNormalizedCode(normalizedCode: string): Promise<boolean> {
    return this.store.has(normalizedCode);
  }

  async findRedirectTarget(normalizedCode: string): Promise<RedirectTarget | null> {
    const record = this.store.get(normalizedCode);
    if (!record) {
      return null;
    }
    return {
      originalUrl: record.originalUrl,
      isActive: record.isActive,
      expiresAt: record.expiresAt,
    };
  }

  seed(record: ShortUrlRecord) {
    this.store.set(record.normalizedCode, record);
  }
}

describe('shortUrl.service', () => {
  it('generates unbiased 7-char lowercase alphanumeric codes via rejection sampling', () => {
    // Bytes >= 252 (252, 253, 254, 255) must be skipped to eliminate modulo bias
    const deterministicBytes = new Uint8Array([255, 254, 0, 1, 252, 25, 26, 35, 2, 3]);
    const code = generateRandomCode(7, () => deterministicBytes);
    expect(code).toBe('abz09cd');
    expect(code).toMatch(/^[a-z0-9]{7}$/);
  });

  it('creates custom alias and rejects case-insensitive duplicates with 409', async () => {
    const repo = new InMemoryShortUrlRepository();
    const service = createShortUrlService({
      repository: repo,
      shortBaseUrl: 'https://krt.id/',
      blockedHostnames: new Set(['krt.id']),
    });

    const created = await service.create({
      originalUrl: 'https://hono.dev',
      customAlias: 'Soal_UAS',
    });

    expect(created).toEqual({
      code: 'Soal_UAS',
      normalizedCode: 'soal_uas',
      shortUrl: 'https://krt.id/Soal_UAS',
      originalUrl: 'https://hono.dev/',
      isCustomAlias: true,
      createdAt: '2026-12-28T08:00:00.000Z',
    });

    await expect(
      service.create({
        originalUrl: 'https://example.com',
        customAlias: 'soal_uas',
      }),
    ).rejects.toMatchObject({
      statusCode: 409,
      errorCode: 'ALIAS_ALREADY_TAKEN',
    });
  });

  it('retries random CSPRNG generation on collision and succeeds', async () => {
    const repo = new InMemoryShortUrlRepository();
    const sequence = ['dup1111', 'dup1111', 'fresh99'];
    let idx = 0;

    const service = createShortUrlService({
      repository: repo,
      shortBaseUrl: 'https://krt.id',
      blockedHostnames: new Set(['krt.id']),
      generateCode: () => sequence[idx++] ?? 'fallback',
    });

    const first = await service.create({ originalUrl: 'https://hono.dev' });
    expect(first.code).toBe('dup1111');
    expect(first.isCustomAlias).toBe(false);

    const second = await service.create({ originalUrl: 'https://mongodb.com' });
    expect(second.code).toBe('fresh99');
    expect(second.isCustomAlias).toBe(false);
  });

  it('throws 500 if all 5 random collision retries are exhausted', async () => {
    const repo = new InMemoryShortUrlRepository();
    const service = createShortUrlService({
      repository: repo,
      shortBaseUrl: 'https://krt.id',
      blockedHostnames: new Set(['krt.id']),
      generateCode: () => 'same123',
    });

    await service.create({ originalUrl: 'https://hono.dev' });

    await expect(service.create({ originalUrl: 'https://mongodb.com' })).rejects.toMatchObject({
      statusCode: 500,
      errorCode: 'INTERNAL_SERVER_ERROR',
    });
  });

  it('reports checkAvailability accurately for available, taken, reserved, and invalid', async () => {
    const repo = new InMemoryShortUrlRepository();
    const service = createShortUrlService({
      repository: repo,
      shortBaseUrl: 'https://krt.id',
      blockedHostnames: new Set(['krt.id']),
    });

    await service.create({ originalUrl: 'https://hono.dev', customAlias: 'soal_praktikum' });

    expect(await service.checkAvailability('soal_baru')).toEqual({
      code: 'soal_baru',
      normalizedCode: 'soal_baru',
      available: true,
      reason: null,
    });

    expect(await service.checkAvailability('SOAL_PRAKTIKUM')).toEqual({
      code: 'SOAL_PRAKTIKUM',
      normalizedCode: 'soal_praktikum',
      available: false,
      reason: 'ALREADY_TAKEN',
    });

    expect(await service.checkAvailability('admin')).toEqual({
      code: 'admin',
      normalizedCode: 'admin',
      available: false,
      reason: 'RESERVED_ALIAS',
    });

    expect(await service.checkAvailability('a!')).toEqual({
      code: 'a!',
      normalizedCode: 'a!',
      available: false,
      reason: 'INVALID_FORMAT',
    });
  });

  it('resolves active redirects case-insensitively and blocks inactive or expired links', async () => {
    const repo = new InMemoryShortUrlRepository();
    const fixedNow = new Date('2026-12-28T12:00:00.000Z');

    repo.seed({
      code: 'Aktif_1',
      normalizedCode: 'aktif_1',
      originalUrl: 'https://hono.dev/',
      isCustomAlias: true,
      isActive: true,
      expiresAt: null,
      createdAt: fixedNow,
    });
    repo.seed({
      code: 'NonAktif',
      normalizedCode: 'nonaktif',
      originalUrl: 'https://example.com/',
      isCustomAlias: true,
      isActive: false,
      expiresAt: null,
      createdAt: fixedNow,
    });
    repo.seed({
      code: 'Expired1',
      normalizedCode: 'expired1',
      originalUrl: 'https://example.com/',
      isCustomAlias: true,
      isActive: true,
      expiresAt: new Date('2026-12-28T11:59:59.000Z'),
      createdAt: fixedNow,
    });

    const service = createShortUrlService({
      repository: repo,
      shortBaseUrl: 'https://krt.id',
      blockedHostnames: new Set(['krt.id']),
      now: () => fixedNow,
    });

    expect(await service.resolveRedirect('aktif_1')).toBe('https://hono.dev/');
    await expect(service.resolveRedirect('nonaktif')).rejects.toThrow(AppError);
    await expect(service.resolveRedirect('expired1')).rejects.toThrow(AppError);
    await expect(service.resolveRedirect('missing_code')).rejects.toThrow(AppError);
  });
});
