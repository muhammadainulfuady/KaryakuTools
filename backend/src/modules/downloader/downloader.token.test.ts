import { describe, expect, it } from 'vitest';
import { AppError } from '../../errors/appError.js';
import {
  createDownloadTokenService,
  type CreateDownloadTokenInput,
} from './downloader.token.js';

const TEST_SECRET = 'unit-test-hmac-secret-at-least-32-bytes-long';

const SAMPLE_INPUT: CreateDownloadTokenInput = {
  platform: 'youtube',
  url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  formatSelector: 'bestvideo[height<=1080]+bestaudio/best',
  ext: 'mp4',
  filename: 'Demo_Video.mp4',
  mode: 'merge-mp4',
};

describe('downloader.token (HMAC-SHA256 ephemeral token)', () => {
  it('menandatangani dan memverifikasi token valid dengan payload utuh', () => {
    const fixedNow = 1_700_000_000_000;
    const tokenService = createDownloadTokenService({
      secret: TEST_SECRET,
      ttlSeconds: 600,
      now: () => fixedNow,
    });

    const token = tokenService.sign(SAMPLE_INPUT);
    expect(token.split('.')).toHaveLength(2);

    const verified = tokenService.verify(token);
    expect(verified).toEqual({
      ...SAMPLE_INPUT,
      exp: Math.floor(fixedNow / 1000) + 600,
    });
  });

  it('menolak token yang sudah kedaluwarsa (expired)', () => {
    let currentTime = 1_700_000_000_000;
    const tokenService = createDownloadTokenService({
      secret: TEST_SECRET,
      ttlSeconds: 600,
      now: () => currentTime,
    });

    const token = tokenService.sign(SAMPLE_INPUT);

    // Tepat di batas kedaluwarsa (600 detik berlalu)
    currentTime += 600 * 1000;

    try {
      tokenService.verify(token);
      expect.unreachable('Seharusnya melempar INVALID_OR_EXPIRED_TOKEN');
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      expect((err as AppError).statusCode).toBe(401);
      expect((err as AppError).errorCode).toBe('INVALID_OR_EXPIRED_TOKEN');
    }
  });

  it('menolak token jika payload diubah (tampered)', () => {
    const tokenService = createDownloadTokenService({
      secret: TEST_SECRET,
      now: () => 1_700_000_000_000,
    });

    const token = tokenService.sign(SAMPLE_INPUT);
    const [, signature] = token.split('.');

    const tamperedPayload = Buffer.from(
      JSON.stringify({
        ...SAMPLE_INPUT,
        url: 'https://evil.com/secret',
        exp: 9_999_999_999,
      }),
      'utf8',
    ).toString('base64url');

    expect(() => tokenService.verify(`${tamperedPayload}.${signature}`)).toThrowError(
      AppError,
    );
  });

  it('menolak signature palsu atau panjang berbeda tanpa crash timingSafeEqual', () => {
    const tokenService = createDownloadTokenService({
      secret: TEST_SECRET,
      now: () => 1_700_000_000_000,
    });

    const token = tokenService.sign(SAMPLE_INPUT);
    const [encodedPayload] = token.split('.');

    expect(() => tokenService.verify(`${encodedPayload}.short`)).toThrowError(AppError);
    expect(() => tokenService.verify('malformed-token-without-dot')).toThrowError(
      AppError,
    );
    expect(() => tokenService.verify('')).toThrowError(AppError);
  });

  it('menolak token yang ditandatangani dengan secret berbeda', () => {
    const signer = createDownloadTokenService({
      secret: TEST_SECRET,
      now: () => 1_700_000_000_000,
    });
    const verifier = createDownloadTokenService({
      secret: 'another-completely-different-secret-32-chars',
      now: () => 1_700_000_000_000,
    });

    const token = signer.sign(SAMPLE_INPUT);
    expect(() => verifier.verify(token)).toThrowError(AppError);
  });

  it('menolak menandatangani URL di luar allowlist platform', () => {
    const tokenService = createDownloadTokenService({
      secret: TEST_SECRET,
    });

    expect(() =>
      tokenService.sign({
        ...SAMPLE_INPUT,
        url: 'https://evil.com/video.mp4',
      }),
    ).toThrowError(AppError);
  });
});
