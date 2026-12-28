export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

export type PasswordStrengthLevel = 'weak' | 'fair' | 'strong' | 'very-strong';

export interface PasswordStrength {
  level: PasswordStrengthLevel;
  score: number; // 0..100
  poolSize: number;
}

const UPPERCASE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE_CHARS = 'abcdefghijklmnopqrstuvwxyz';
const NUMBER_CHARS = '0123456789';
const SYMBOL_CHARS = '!@#$%^&*()-_=+[]{};:,.?';
const AMBIGUOUS_SET = new Set(['0', 'O', 'o', '1', 'I', 'l']);

function filterAmbiguous(chars: string, exclude: boolean): string {
  if (!exclude) return chars;
  return [...chars].filter((ch) => !AMBIGUOUS_SET.has(ch)).join('');
}

/**
 * Menghasilkan bilangan bulat acak seragam di rentang [0, maxExclusive)
 * menggunakan Web Crypto CSPRNG dengan rejection sampling (bebas modulo bias).
 */
export function secureRandomInt(maxExclusive: number): number {
  if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
    throw new Error('maxExclusive harus bilangan bulat positif.');
  }
  if (maxExclusive === 1) return 0;

  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
    throw new Error('Perangkat ini tidak mendukung generator acak aman.');
  }

  const maxUint32 = 0x1_0000_0000;
  const limit = maxUint32 - (maxUint32 % maxExclusive);
  const buffer = new Uint32Array(1);

  while (true) {
    cryptoObj.getRandomValues(buffer);
    const candidate = buffer[0]!;
    if (candidate < limit) {
      return candidate % maxExclusive;
    }
  }
}

export function buildCharacterSets(options: PasswordOptions): string[] {
  const sets: string[] = [];
  if (options.uppercase) sets.push(filterAmbiguous(UPPERCASE_CHARS, options.excludeAmbiguous));
  if (options.lowercase) sets.push(filterAmbiguous(LOWERCASE_CHARS, options.excludeAmbiguous));
  if (options.numbers) sets.push(filterAmbiguous(NUMBER_CHARS, options.excludeAmbiguous));
  if (options.symbols) sets.push(filterAmbiguous(SYMBOL_CHARS, options.excludeAmbiguous));
  return sets.filter((s) => s.length > 0);
}

export function generatePassword(options: PasswordOptions): string {
  const clampedLength = Math.max(8, Math.min(128, Math.floor(options.length)));
  const sets = buildCharacterSets(options);
  if (sets.length === 0) {
    throw new Error('Minimal satu jenis karakter harus dipilih.');
  }

  const fullPool = sets.join('');
  const chars: string[] = [];

  // Jamin minimal 1 karakter dari setiap jenis karakter yang aktif
  for (const set of sets) {
    if (chars.length < clampedLength) {
      chars.push(set[secureRandomInt(set.length)]!);
    }
  }

  while (chars.length < clampedLength) {
    chars.push(fullPool[secureRandomInt(fullPool.length)]!);
  }

  // Fisher-Yates shuffle dengan CSPRNG
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = secureRandomInt(i + 1);
    const tmp = chars[i]!;
    chars[i] = chars[j]!;
    chars[j] = tmp;
  }

  return chars.join('');
}

export function generatePasswordBatch(options: PasswordOptions, count = 5): string[] {
  const safeCount = Math.max(1, Math.min(20, Math.floor(count)));
  return Array.from({ length: safeCount }, () => generatePassword(options));
}

export function evaluatePasswordStrength(options: PasswordOptions): PasswordStrength {
  const sets = buildCharacterSets(options);
  const poolSize = sets.reduce((sum, s) => sum + s.length, 0);
  if (poolSize <= 1) {
    return { level: 'weak', score: 15, poolSize };
  }

  const length = Math.max(8, Math.min(128, Math.floor(options.length)));
  const bits = length * Math.log2(poolSize);

  if (bits < 45) return { level: 'weak', score: 25, poolSize };
  if (bits < 65) return { level: 'fair', score: 52, poolSize };
  if (bits < 90) return { level: 'strong', score: 78, poolSize };
  return { level: 'very-strong', score: 100, poolSize };
}
