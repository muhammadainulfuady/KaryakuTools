import { describe, expect, it } from 'vitest';
import { AppError } from '../../errors/appError.js';
import {
  inspectDownloaderBodySchema,
  sanitizeDownloadFilename,
  validateFormatSelector,
  validatePlatformUrl,
} from './downloader.validator.js';

describe('downloader.validator', () => {
  describe('inspectDownloaderBodySchema', () => {
    it('menerima platform valid dan URL non-kosong', () => {
      const parsed = inspectDownloaderBodySchema.parse({
        platform: 'youtube',
        url: '  https://www.youtube.com/watch?v=dQw4w9WgXcQ  ',
      });
      expect(parsed).toEqual({
        platform: 'youtube',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      });
    });

    it('menolak platform di luar tiktok/youtube/capcut', () => {
      const result = inspectDownloaderBodySchema.safeParse({
        platform: 'instagram',
        url: 'https://www.instagram.com/reel/abc',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('validatePlatformUrl', () => {
    it('menerima URL resmi untuk TikTok, YouTube, dan CapCut', () => {
      expect(
        validatePlatformUrl('tiktok', 'https://vt.tiktok.com/ZSY12345/'),
      ).toBe('https://vt.tiktok.com/ZSY12345/');
      expect(
        validatePlatformUrl('tiktok', 'https://www.tiktok.com/@user/video/123456'),
      ).toBe('https://www.tiktok.com/@user/video/123456');
      expect(
        validatePlatformUrl('youtube', 'https://youtu.be/dQw4w9WgXcQ'),
      ).toBe('https://youtu.be/dQw4w9WgXcQ');
      expect(
        validatePlatformUrl('youtube', 'https://music.youtube.com/watch?v=abc123'),
      ).toBe('https://music.youtube.com/watch?v=abc123');
      expect(
        validatePlatformUrl('capcut', 'https://www.capcut.com/t/Zs8abc123/'),
      ).toBe('https://www.capcut.com/t/Zs8abc123/');
      expect(
        validatePlatformUrl('capcut', 'https://www.capcut.net/template-detail/123'),
      ).toBe('https://www.capcut.net/template-detail/123');
    });

    it('menolak ketidakcocokan platform (mis. link TikTok di YouTube)', () => {
      expect(() =>
        validatePlatformUrl('youtube', 'https://www.tiktok.com/@user/video/123'),
      ).toThrowError(AppError);

      try {
        validatePlatformUrl('youtube', 'https://www.tiktok.com/@user/video/123');
      } catch (err) {
        expect(err).toBeInstanceOf(AppError);
        expect((err as AppError).statusCode).toBe(422);
        expect((err as AppError).errorCode).toBe('INVALID_PLATFORM_URL');
      }
    });

    it('menolak domain spoofing, subdomain palsu, dan domain asing', () => {
      const spoofed = [
        'https://youtube.com.evil.com/watch?v=123',
        'https://evil.com/?ref=youtube.com/watch?v=123',
        'https://evil-tiktok.com/@user/video/1',
        'https://www.instagram.com/reel/123',
        'http://127.0.0.1/watch?v=123',
        'http://localhost/watch?v=123',
      ];

      for (const url of spoofed) {
        expect(() => validatePlatformUrl('youtube', url)).toThrowError(AppError);
      }
    });

    it('menolak protokol terlarang, kredensial URL, port kustom, dan command/argument injection', () => {
      const dangerous = [
        'javascript:alert(1)',
        'file:///etc/passwd',
        'https://user:pass@www.youtube.com/watch?v=123',
        'https://www.youtube.com:8443/watch?v=123',
        '--exec=whoami',
        'https://www.youtube.com/watch?v=123\r\nX-Injected: 1',
        'https://www.youtube.com/watch?v=123 --output /tmp/pwn',
        'https://www.youtube.com/',
      ];

      for (const url of dangerous) {
        expect(() => validatePlatformUrl('youtube', url)).toThrowError(AppError);
      }
    });
  });

  describe('validateFormatSelector', () => {
    it('menerima format selector yt-dlp yang valid', () => {
      expect(
        validateFormatSelector('bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]'),
      ).toBe('bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]');
    });

    it('menolak karakter shell injection atau flag awalan tanda hubung', () => {
      const badSelectors = [
        '-f best',
        'best; rm -rf /',
        'best$(whoami)',
        'best`id`',
        'best\n--exec=calc',
        '',
      ];

      for (const selector of badSelectors) {
        expect(() => validateFormatSelector(selector)).toThrowError(AppError);
      }
    });
  });

  describe('sanitizeDownloadFilename', () => {
    it('membersihkan path traversal, header injection, dan karakter ilegal OS', () => {
      const safe = sanitizeDownloadFilename(
        '../../Evil "Video"\r\nSet-Cookie: a=1 | HD? *Demo*',
        'mp4',
      );
      expect(safe).not.toContain('..');
      expect(safe).not.toContain('\r');
      expect(safe).not.toContain('\n');
      expect(safe).not.toContain('"');
      expect(safe).not.toContain('/');
      expect(safe.endsWith('.mp4')).toBe(true);
    });

    it('menggunakan fallback aman jika judul kosong atau hanya simbol/emoji', () => {
      expect(sanitizeDownloadFilename('🔥✨🎵!!!', 'mp3')).toBe(
        'karyakutools-media.mp3',
      );
    });

    it('memotong nama file yang sangat panjang secara aman', () => {
      const longTitle = 'A'.repeat(200);
      const safe = sanitizeDownloadFilename(longTitle, 'mp4');
      expect(safe.length).toBeLessThanOrEqual(84);
      expect(safe.endsWith('.mp4')).toBe(true);
    });
  });
});
