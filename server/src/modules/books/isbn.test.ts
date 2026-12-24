import { describe, expect, it } from 'vitest';
import { normalizeIsbn } from './isbn.js';

describe('normalizeIsbn', () => {
  it('accepts 13 digits with dashes', () => {
    expect(normalizeIsbn('978-0-306-40615-7')).toBe('9780306406157');
  });

  it('turns an old ISBN of 10 characters into 13 digits', () => {
    expect(normalizeIsbn('0-306-40615-2')).toBe('9780306406157');
    expect(normalizeIsbn('0-8044-2957-X')).toBe('9780804429573');
  });

  it('refuses a wrong check digit or length', () => {
    expect(normalizeIsbn('9780306406158')).toBeNull();
    expect(normalizeIsbn('0306406153')).toBeNull();
    expect(normalizeIsbn('12345')).toBeNull();
  });
});
