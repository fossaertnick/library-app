import { describe, expect, it } from 'vitest';
import { testContext } from '../../testing/fixtures.js';
import { lend } from '../loans/loan.service.js';
import { addClosingDay, nextOpenDay } from './calendar.service.js';

describe('closing days', () => {
  it('skips Sundays and closing days', () => {
    const { ctx } = testContext();
    addClosingDay(ctx, { date: '2026-12-28', reason: 'Inventory' });
    // 27 December 2026 is a Sunday
    expect(nextOpenDay(ctx, '2026-12-27')).toBe('2026-12-29');
    expect(nextOpenDay(ctx, '2026-12-26')).toBe('2026-12-26');
  });

  it('moves loans that were due on a new closing day', () => {
    const { ctx, member, copy } = testContext();
    const loan = lend(ctx, member.id, copy.barcode);
    const result = addClosingDay(ctx, { date: loan.dueOn, reason: 'Strike' });
    expect(result.movedLoans).toBe(1);
    expect(loan.dueOn > result.closingDay.date).toBe(true);
  });

  it('refuses a day in the past, a Sunday and the same day twice', () => {
    const { ctx } = testContext();
    expect(() => addClosingDay(ctx, { date: '2020-01-01', reason: 'x' })).toThrow(/past/);
    expect(() => addClosingDay(ctx, { date: '2026-12-27', reason: 'x' })).toThrow(/Sunday/);
    addClosingDay(ctx, { date: '2026-12-25', reason: 'Christmas' });
    expect(() => addClosingDay(ctx, { date: '2026-12-25', reason: 'x' })).toThrow(/already/);
  });
});
