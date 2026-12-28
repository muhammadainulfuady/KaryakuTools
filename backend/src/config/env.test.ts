import { describe, expect, it } from 'vitest';
import { parseEnv } from './env.js';

describe('parseEnv', () => {
  it('loads safe development defaults when env is minimal', () => {
    const env = parseEnv({});

    expect(env.NODE_ENV).toBe('development');
    expect(env.PORT).toBe(3000);
    expect(env.HOST).toBe('0.0.0.0');
    expect(env.TRUST_PROXY).toBe(false);
    expect(env.CORS_ORIGINS).toEqual(['http://localhost:5173']);
    expect(env.MAX_CONCURRENT_DOWNLOADS).toBe(4);
  });

  it('parses comma-separated CORS origins and boolean TRUST_PROXY', () => {
    const env = parseEnv({
      PORT: '4000',
      TRUST_PROXY: 'true',
      CORS_ORIGINS: 'https://karyakutools.com, https://www.karyakutools.com',
    });

    expect(env.PORT).toBe(4000);
    expect(env.TRUST_PROXY).toBe(true);
    expect(env.CORS_ORIGINS).toEqual([
      'https://karyakutools.com',
      'https://www.karyakutools.com',
    ]);
  });

  it('rejects weak or default DOWNLOAD_TOKEN_SECRET in production', () => {
    expect(() =>
      parseEnv({
        NODE_ENV: 'production',
        DOWNLOAD_TOKEN_SECRET: 'dev-only-secret-change-me-at-least-32-chars',
      }),
    ).toThrow(/DOWNLOAD_TOKEN_SECRET/);

    expect(() =>
      parseEnv({
        NODE_ENV: 'production',
        DOWNLOAD_TOKEN_SECRET: 'short-secret-1234',
      }),
    ).toThrow(/DOWNLOAD_TOKEN_SECRET/);
  });

  it('accepts strong random DOWNLOAD_TOKEN_SECRET in production', () => {
    const env = parseEnv({
      NODE_ENV: 'production',
      DOWNLOAD_TOKEN_SECRET: '9a8f7e6d5c4b3a29182736455463728190abcdef12345678',
    });

    expect(env.NODE_ENV).toBe('production');
  });

  it('rejects non-http SHORT_BASE_URL protocols', () => {
    expect(() =>
      parseEnv({
        SHORT_BASE_URL: 'javascript:alert(1)',
      }),
    ).toThrow();
  });
});
