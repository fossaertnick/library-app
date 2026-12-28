import { describe, expect, it } from 'vitest';
import { addMember, testContext } from '../../testing/fixtures.js';
import { placeHold } from '../holds/hold.service.js';
import { lend, returnCopy } from '../loans/loan.service.js';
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

  it('gives members an extra day to collect a hold', () => {
    const { ctx, member, book, copy } = testContext();
    lend(ctx, member.id, copy.barcode);
    const hold = placeHold(ctx, addMember(ctx, 'Bob').id, book.id);
    returnCopy(ctx, copy.barcode);
    expect(hold.pickupBy).toBe('2026-12-08');
    addClosingDay(ctx, { date: '2026-12-08', reason: 'Strike' });
    expect(hold.pickupBy).toBe('2026-12-09');
  });

  it('refuses a day in the past, a Sunday and the same day twice', () => {
    const { ctx } = testContext();
    expect(() => addClosingDay(ctx, { date: '2020-01-01', reason: 'x' })).toThrow(/past/);
    expect(() => addClosingDay(ctx, { date: '2026-12-27', reason: 'x' })).toThrow(/Sunday/);
    addClosingDay(ctx, { date: '2026-12-25', reason: 'Christmas' });
    expect(() => addClosingDay(ctx, { date: '2026-12-25', reason: 'x' })).toThrow(/already/);
  });
});
