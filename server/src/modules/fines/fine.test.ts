import { describe, expect, it } from 'vitest';
import { testContext } from '../../testing/fixtures.js';
import { addManualFine, balanceOf, listFines, payAll, payFine, waiveFine } from './fine.service.js';

describe('fines', () => {
  const add = (ctx: ReturnType<typeof testContext>['ctx'], amount: number) =>
    addManualFine(ctx, { memberId: 1, reason: 'damage', amount });

  it('adds up what a member still has to pay', () => {
    const { ctx, member } = testContext();
    const [paid, waived] = [add(ctx, 1.1), add(ctx, 2.2), add(ctx, 3.3)];
    payFine(ctx, paid.id);
    waiveFine(ctx, waived.id, 'Library was closed');
    expect(waived.waivedReason).toBe('Library was closed');
    expect(balanceOf(ctx, member.id)).toBe(3.3);
    expect(listFines(ctx, { open: true })).toHaveLength(1);
    expect(listFines(ctx, { open: false, memberId: member.id })).toHaveLength(3);
    expect(() => payFine(ctx, waived.id)).toThrow(/settled/);
  });

  it('pays everything at once', () => {
    const { ctx, member } = testContext();
    add(ctx, 0.1);
    add(ctx, 0.2);
    expect(payAll(ctx, member.id)).toEqual({ paid: 2, amount: 0.3 });
    expect(() => payAll(ctx, member.id)).toThrow(/nothing to pay/);
  });
});
