import { describe, expect, it } from 'vitest';
import { AppError } from '../../errors/appError.js';
import {
  extractBlockedHostnames,
  validateAliasFormat,
  validateOriginalUrl,
} from './shortUrl.validator.js';

const blockedHosts = extractBlockedHostnames([
  'https://krt.id',
  'https://karyakutools.com',
]);

describe('shortUrl.validator', () => {
  describe('validateOriginalUrl', () => {
    it('accepts valid http and https public URLs', () => {
      expect(validateOriginalUrl('https://hono.dev/docs', blockedHosts)).toBe(
        'https://hono.dev/docs',
      );
      expect(validateOriginalUrl('http://example.com/path?a=1', blockedHosts)).toBe(
        'http://example.com/path?a=1',
      );
    });

    it('rejects dangerous non-http protocols (XSS / file)', () => {
      for (const bad of [
        'javascript:alert(1)',
        'data:text/html,<script>alert(1)</script>',
        'file:///etc/passwd',
        'ftp://example.com/file.zip',
      ]) {
        expect(() => validateOriginalUrl(bad, blockedHosts)).toThrow(AppError);
      }
    });

    it('rejects loopback, localhost, and private network IPs (anti-SSRF)', () => {
      for (const privateUrl of [
        'http://localhost:3000/test',
        'http://sub.localhost/test',
        'http://printer.local/status',
        'http://127.0.0.1/admin',
        'http://10.0.0.1/internal',
        'http://172.16.5.1/internal',
        'http://192.168.1.1/router',
        'http://169.254.169.254/latest/meta-data/',
        'http://0.0.0.0/',
        'http://[::1]:3000/',
      ]) {
        expect(() => validateOriginalUrl(privateUrl, blockedHosts)).toThrow(AppError);
      }
    });

    it('rejects self-domain URLs to prevent infinite redirect loops', () => {
      expect(() => validateOriginalUrl('https://krt.id/soal_uas', blockedHosts)).toThrow(
        AppError,
      );
      expect(() =>
        validateOriginalUrl('https://KARYAKUTOOLS.COM/tools/short-url', blockedHosts),
      ).toThrow(AppError);
    });

    it('rejects URLs exceeding 2048 characters', () => {
      const tooLong = `https://example.com/${'a'.repeat(2040)}`;
      expect(() => validateOriginalUrl(tooLong, blockedHosts)).toThrow(AppError);
    });

    it('prevents IPv6 false-positives on public domains and blocks trailing-dot/mapped-IPv6/credential bypasses', () => {
      // Domain publik yang berawalan fc/fd/fea/feb tidak boleh terkena false-positive blokir IPv6
      expect(
        validateOriginalUrl('https://fcm.googleapis.com/fcm/send', blockedHosts),
      ).toBe('https://fcm.googleapis.com/fcm/send');
      expect(
        validateOriginalUrl('https://featured.org/article', blockedHosts),
      ).toBe('https://featured.org/article');

      // Bypass trailing dot, IPv4-mapped IPv6 private/CGNAT, dan URL kredensial phishing wajib ditolak
      for (const bypassUrl of [
        'http://localhost./secret',
        'https://krt.id./loop',
        'http://[::ffff:172.16.0.1]/internal',
        'http://[::ffff:100.64.0.1]/cgnat',
        'https://google.com@evil.com/phish',
      ]) {
        expect(() => validateOriginalUrl(bypassUrl, blockedHosts)).toThrow(AppError);
      }
    });
  });

  describe('validateAliasFormat', () => {
    it('accepts valid 3-64 char alphanumeric, underscore, and hyphen aliases', () => {
      const res = validateAliasFormat('Soal_Praktikum-2026');
      expect(res).toEqual({
        valid: true,
        code: 'Soal_Praktikum-2026',
        normalizedCode: 'soal_praktikum-2026',
      });
    });

    it('rejects too short, too long, or invalid-character aliases', () => {
      for (const bad of ['ab', 'a'.repeat(65), 'soal praktikum', 'soal/uas', 'soal@uas']) {
        const res = validateAliasFormat(bad);
        expect(res.valid).toBe(false);
        if (!res.valid) {
          expect(res.reason).toBe('INVALID_FORMAT');
        }
      }
    });

    it('blocks reserved slugs case-insensitively', () => {
      for (const slug of ['api', 'API', 'Admin', 'short-url', 'youtube', 'health', 'tools']) {
        const res = validateAliasFormat(slug);
        expect(res.valid).toBe(false);
        if (!res.valid) {
          expect(res.reason).toBe('RESERVED_ALIAS');
        }
      }
    });
  });
});
