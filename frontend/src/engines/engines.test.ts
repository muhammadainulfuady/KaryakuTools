import { describe, expect, it } from 'vitest';
import {
  evaluatePasswordStrength,
  generatePassword,
  generatePasswordBatch,
  secureRandomInt,
  type PasswordOptions,
} from './passwordGen';
import { calculateContrastRatio } from './qrCode';
import { defringeRgbaBuffer } from './removeBg';

describe('Password Generator Engine (CSPRNG)', () => {
  const baseOptions: PasswordOptions = {
    length: 20,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    excludeAmbiguous: false,
  };

  it('menghasilkan secureRandomInt dalam batas [0, maxExclusive)', () => {
    for (let i = 0; i < 100; i += 1) {
      const value = secureRandomInt(37);
      expect(Number.isInteger(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(37);
    }
  });

  it('memenuhi panjang tepat dan menyertakan seluruh kategori karakter aktif', () => {
    const pwd = generatePassword(baseOptions);
    expect(pwd).toHaveLength(20);
    expect(/[A-Z]/.test(pwd)).toBe(true);
    expect(/[a-z]/.test(pwd)).toBe(true);
    expect(/[0-9]/.test(pwd)).toBe(true);
    expect(/[!@#$%^&*()\-_=+[\]{};:,.?]/.test(pwd)).toBe(true);
  });

  it('menghilangkan karakter mirip saat excludeAmbiguous aktif', () => {
    const pwd = generatePassword({ ...baseOptions, length: 64, excludeAmbiguous: true });
    expect(pwd).toHaveLength(64);
    expect(/[0Oo1Il]/.test(pwd)).toBe(false);
  });

  it('menghasilkan batch password dengan jumlah tepat', () => {
    const batch = generatePasswordBatch(baseOptions, 5);
    expect(batch).toHaveLength(5);
    expect(new Set(batch).size).toBeGreaterThan(1);
  });

  it('mengevaluasi kekuatan password meningkat seiring panjang & ragam karakter', () => {
    const weak = evaluatePasswordStrength({
      length: 8,
      uppercase: false,
      lowercase: false,
      numbers: true,
      symbols: false,
      excludeAmbiguous: false,
    });
    const strong = evaluatePasswordStrength(baseOptions);
    expect(weak.level).toBe('weak');
    expect(strong.level).toBe('very-strong');
    expect(strong.score).toBeGreaterThan(weak.score);
  });
});

describe('QR Code Contrast Guard Engine', () => {
  it('menghitung kontras hitam vs putih tepat 21:1', () => {
    expect(calculateContrastRatio('#000000', '#ffffff')).toBe(21);
  });

  it('mendeteksi pasangan warna tipis di bawah 3.0:1', () => {
    expect(calculateContrastRatio('#cbd5e1', '#ffffff')).toBeLessThan(3);
  });
});

describe('Remove Background Edge Defringing Engine', () => {
  it('menghilangkan garis merah tipis (color fringe) pada tepi objek putih sambil menjaga bagian dalam tetap utuh', () => {
    // Buat kanvas 9x9: baris 0-1 transparan, baris 2 tepi merah-muda (fringe), baris 3-8 foreground putih murni
    const w = 9;
    const h = 9;
    const buf = new Uint8ClampedArray(w * h * 4);

    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const p = (y * w + x) * 4;
        if (y <= 1) {
          buf[p] = 255;
          buf[p + 1] = 0;
          buf[p + 2] = 0;
          buf[p + 3] = 5; // sisa alpha tipis -> harus menjadi 0
        } else if (y === 2) {
          // Tepi semi-transparan terkena bias merah dari latar lama
          buf[p] = 250;
          buf[p + 1] = 80;
          buf[p + 2] = 80;
          buf[p + 3] = 180;
        } else {
          // Foreground putih bersih
          buf[p] = 248;
          buf[p + 1] = 248;
          buf[p + 2] = 248;
          buf[p + 3] = 255;
        }
      }
    }

    defringeRgbaBuffer(buf, w, h);

    // Piksel baris 0-1 harus bersih transparan (alpha = 0)
    expect(buf[(1 * w + 4) * 4 + 3]).toBe(0);

    // Piksel tepi (baris 2, kolom 4) harus terbebas dari warna merah (G & B naik mendekati putih ~248)
    const edgeIdx = (2 * w + 4) * 4;
    expect(buf[edgeIdx + 1]).toBeGreaterThan(220);
    expect(buf[edgeIdx + 2]).toBeGreaterThan(220);

    // Piksel dalam (baris 6, kolom 4) tetap putih utuh & opaque
    const innerIdx = (6 * w + 4) * 4;
    expect(buf[innerIdx]).toBe(248);
    expect(buf[innerIdx + 3]).toBe(255);
  });
});
