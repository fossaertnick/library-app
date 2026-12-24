import { describe, expect, it } from 'vitest';
import { Input } from './input.js';

describe('Input', () => {
  it('trims text and refuses an empty or too long value', () => {
    expect(new Input({ name: '  Ann ' }).text('name', 'Name')).toBe('Ann');
    expect(() => new Input({ name: '  ' }).text('name', 'Name')).toThrow('Name is required.');
    expect(() => new Input({ name: 'abcd' }).text('name', 'Name', 3)).toThrow(/at most 3/);
    expect(() => new Input(null).text('name', 'Name')).toThrow('Name is required.');
  });

  it('reads whole numbers within limits', () => {
    expect(new Input({ n: '5' }).int('n', 'Number', 1, 10)).toBe(5);
    expect(new Input({ n: '' }).optionalInt('n', 'Number', 1, 10)).toBeNull();
    expect(() => new Input({ n: 11 }).int('n', 'Number', 1, 10)).toThrow(/from 1 to 10/);
    expect(() => new Input({ n: 1.5 }).int('n', 'Number', 1, 10)).toThrow(/whole number/);
  });

  it('rounds amounts to cents', () => {
    expect(new Input({ price: 2.345 }).amount('price', 'Price')).toBe(2.35);
    expect(() => new Input({ price: -1 }).amount('price', 'Price')).toThrow(/amount/);
    expect(() => new Input({}).amount('price', 'Price')).toThrow(/amount/);
  });

  it('keeps every id once', () => {
    expect(new Input({ ids: [3, 3, 1] }).ids('ids', 'Books')).toEqual([3, 1]);
    expect(() => new Input({ ids: ['x'] }).ids('ids', 'Books')).toThrow(/list of ids/);
  });
});
