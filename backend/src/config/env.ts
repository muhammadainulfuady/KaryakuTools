import { z } from 'zod';

const DEV_PLACEHOLDER_SECRET = 'dev-only-secret-change-me-at-least-32-chars';

const booleanFromEnv = z
  .enum(['true', 'false'])
  .default('false')
  .transform((value) => value === 'true');

const httpUrlSchema = z.string().refine((value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}, 'URL harus valid dan menggunakan protokol http:// atau https://');

const rawEnvSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    HOST: z.string().min(1).default('0.0.0.0'),
    SHORT_BASE_URL: httpUrlSchema.default('http://localhost:3000'),
    FRONTEND_URL: httpUrlSchema.default('http://localhost:5173'),
    CORS_ORIGINS: z
      .string()
      .default('http://localhost:5173')
      .transform((value) =>
        value
          .split(',')
          .map((origin) => origin.trim())
          .filter(Boolean),
      ),
    TRUST_PROXY: booleanFromEnv,
    MONGODB_URI: z.string().min(1).default('mongodb://localhost:27017/karyakutools'),
    DOWNLOAD_TOKEN_SECRET: z.string().min(16).default(DEV_PLACEHOLDER_SECRET),
    MAX_CONCURRENT_DOWNLOADS: z.coerce.number().int().min(1).max(20).default(4),
    YTDLP_BIN: z.string().min(1).default('yt-dlp'),
    FFMPEG_BIN: z.string().min(1).default('ffmpeg'),
  })
  .superRefine((data, ctx) => {
    if (data.NODE_ENV === 'production') {
      if (
        data.DOWNLOAD_TOKEN_SECRET.length < 32 ||
        data.DOWNLOAD_TOKEN_SECRET === DEV_PLACEHOLDER_SECRET
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['DOWNLOAD_TOKEN_SECRET'],
          message:
            'DOWNLOAD_TOKEN_SECRET di produksi wajib minimal 32 karakter acak dan tidak boleh memakai nilai default',
        });
      }
    }
  });

export type EnvConfig = z.infer<typeof rawEnvSchema>;

export function parseEnv(rawEnv: Record<string, string | undefined>): EnvConfig {
  return rawEnvSchema.parse(rawEnv);
}
