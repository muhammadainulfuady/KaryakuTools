import { describe, expect, it } from 'vitest';
import { isDuplicateKeyError } from './shortUrl.repository.js';

describe('shortUrl.repository helpers', () => {
  it('detects MongoDB E11000 duplicate key errors accurately', () => {
    expect(isDuplicateKeyError({ code: 11000, message: 'E11000 duplicate key' })).toBe(true);
    expect(isDuplicateKeyError({ code: 121 })).toBe(false);
    expect(isDuplicateKeyError(new Error('generic error'))).toBe(false);
    expect(isDuplicateKeyError(null)).toBe(false);
    expect(isDuplicateKeyError('11000')).toBe(false);
  });
});
