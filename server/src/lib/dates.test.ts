import { describe, expect, it } from 'vitest';
import { addDays, addMonths, daysBetween, isDay, weekdayOf } from './dates.js';

describe('dates', () => {
  it('recognises real days only', () => {
    expect(isDay('2026-12-24')).toBe(true);
    expect(isDay('2026-02-30')).toBe(false);
    expect(isDay('24/12/2026')).toBe(false);
    expect(isDay(undefined)).toBe(false);
  });

  it('counts over the end of a month and a year', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(daysBetween('2026-12-30', '2027-01-02')).toBe(3);
    expect(daysBetween('2027-01-02', '2026-12-30')).toBe(-3);
  });

  it('keeps to the last day of a shorter month', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2026-12-15', 12)).toBe('2027-12-15');
  });

  it('starts the week on Monday', () => {
    expect(weekdayOf('2026-12-21')).toBe(0);
    expect(weekdayOf('2026-12-27')).toBe(6);
  });
});
