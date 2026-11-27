import { describe, expect, it } from 'vitest';
import { isValidPasskey } from '../src/index.js';

describe('isValidPasskey', () => {
  it('accepts exactly six digits', () => {
    expect(isValidPasskey('123456')).toBe(true);
  });
  it('rejects wrong length, letters and empty input', () => {
    expect(isValidPasskey('12345')).toBe(false);
    expect(isValidPasskey('1234567')).toBe(false);
    expect(isValidPasskey('12a456')).toBe(false);
    expect(isValidPasskey('')).toBe(false);
  });
});
