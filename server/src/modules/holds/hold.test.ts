import { describe, expect, it } from 'vitest';
import { addMember, testContext } from '../../testing/fixtures.js';
import { lend, returnCopy } from '../loans/loan.service.js';
import { cancelHold, expireHolds, listHolds, moveToFront, placeHold } from './hold.service.js';

function withQueue() {
  const base = testContext();
  const { ctx, member, copy, book } = base;
  const bob = addMember(ctx, 'Bob');
  const cleo = addMember(ctx, 'Cleo');
  lend(ctx, member.id, copy.barcode);
  return { ...base, first: placeHold(ctx, bob.id, book.id), second: placeHold(ctx, cleo.id, book.id) };
}

describe('holds', () => {
  it('is only possible for a book that is out, once, and not for your own loan', () => {
    const { ctx, member, book, copy } = testContext();
    expect(() => placeHold(ctx, member.id, book.id)).toThrow(/available now/);
    lend(ctx, member.id, copy.barcode);
    expect(() => placeHold(ctx, member.id, book.id)).toThrow(/at home/);
    const bob = addMember(ctx, 'Bob');
    placeHold(ctx, bob.id, book.id);
    expect(() => placeHold(ctx, bob.id, book.id)).toThrow(/already/);
  });

  it('shows the place in the queue and can move someone to the front', () => {
    const { ctx, second } = withQueue();
    expect(listHolds(ctx, {}).map((h) => [h.memberName, h.position])).toEqual([['Bob', 1], ['Cleo', 2]]);
    moveToFront(ctx, second.id);
    expect(listHolds(ctx, {}).map((h) => h.memberName)).toEqual(['Cleo', 'Bob']);
  });

  it('passes the copy on when the hold is cancelled', () => {
    const { ctx, copy, first, second } = withQueue();
    returnCopy(ctx, copy.barcode);
    expect(first).toMatchObject({ status: 'ready', pickupBy: '2026-12-08' });
    cancelHold(ctx, first.id);
    expect(second.status).toBe('ready');
    cancelHold(ctx, second.id);
    expect(copy.status).toBe('available');
    expect(() => cancelHold(ctx, second.id)).toThrow(/closed/);
  });

  it('expires after the last day to collect and tells both members', () => {
    const { ctx, copy, first, second, goTo } = withQueue();
    returnCopy(ctx, copy.barcode);
    goTo('2026-12-08');
    expect(expireHolds(ctx)).toBe(0);
    goTo('2026-12-09');
    expect(expireHolds(ctx)).toBe(1);
    expect([first.status, second.status]).toEqual(['expired', 'ready']);
    expect(ctx.store.messages.all().map((m) => m.subject)).toEqual([
      '"The Quiet Harbour" is ready for you',
      '"The Quiet Harbour" is ready for you',
      '"The Quiet Harbour" was not collected',
    ]);
  });
});
