import { describe, expect, it } from 'vitest';
import {
  evaluatePasswordStrength,
  generatePassword,
  generatePasswordBatch,
  secureRandomInt,
  type PasswordOptions,
} from './passwordGen';
import { calculateContrastRatio } from './qrCode';
import { computeTargetDimensions, isFactorAllowedForInput } from './upscaler';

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

describe('Upscaler Dimension Guard Engine', () => {
  it('menolak input > 2048px dan menolak 4x bila hasil melebihi 4096px', () => {
    expect(isFactorAllowedForInput({ width: 2049, height: 1000 }, 2)).toBe(false);
    expect(isFactorAllowedForInput({ width: 1200, height: 800 }, 4)).toBe(false);
    expect(isFactorAllowedForInput({ width: 1200, height: 800 }, 2)).toBe(true);
    expect(isFactorAllowedForInput({ width: 1024, height: 1024 }, 4)).toBe(true);
  });

  it('membatasi dimensi target maksimal 4096px', () => {
    expect(computeTargetDimensions({ width: 1500, height: 1000 }, 4)).toEqual({
      width: 4096,
      height: 2731,
    });
  });
});
