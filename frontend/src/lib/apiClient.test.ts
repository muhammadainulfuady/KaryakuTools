import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ApiClientError,
  apiClient,
  buildDownloadStreamUrl,
  formatApiErrorMessage,
} from './apiClient';

describe('API Client & Pemetaan Error Domain', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('membuat short URL dan membaca data response standar', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          code: 201,
          status: 'success',
          message: 'Short URL berhasil dibuat',
          data: {
            code: 'catatan_kuliah',
            normalizedCode: 'catatan_kuliah',
            shortUrl: 'http://localhost:3000/catatan_kuliah',
            originalUrl: 'https://example.com/materi',
            isCustomAlias: true,
            createdAt: '2026-12-28T10:00:00.000Z',
          },
        }),
        { status: 201, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const created = await apiClient.createShortUrl({
      originalUrl: 'https://example.com/materi',
      customAlias: 'catatan_kuliah',
    });

    expect(created.code).toBe('catatan_kuliah');
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/short-urls',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('memetakan 409 ALIAS_ALREADY_TAKEN & 429 Retry-After menjadi pesan ramah pengguna (ID & EN)', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          code: 429,
          status: 'error',
          errorCode: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many requests',
        }),
        {
          status: 429,
          headers: { 'Content-Type': 'application/json', 'Retry-After': '45' },
        },
      ),
    );

    try {
      await apiClient.checkShortAlias('demo_alias');
      expect.fail('Seharusnya melempar ApiClientError');
    } catch (err) {
      expect(err).toBeInstanceOf(ApiClientError);
      const idMsg = formatApiErrorMessage(err, 'id');
      const enMsg = formatApiErrorMessage(err, 'en');
      expect(idMsg).toContain('45 detik');
      expect(enMsg).toContain('45s');
    }

    const conflictErr = new ApiClientError({
      statusCode: 409,
      errorCode: 'ALIAS_ALREADY_TAKEN',
      message: 'Alias taken',
    });
    expect(formatApiErrorMessage(conflictErr, 'id')).toContain('sudah dipakai');
    expect(formatApiErrorMessage(conflictErr, 'en')).toContain('already taken');
  });

  it('meng-encode downloadToken secara aman pada URL stream download', () => {
    const url = buildDownloadStreamUrl('abc+def/123==');
    expect(url).toBe('/api/v1/downloader/download?token=abc%2Bdef%2F123%3D%3D');
  });
});
