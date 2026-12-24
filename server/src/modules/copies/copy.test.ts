import { describe, expect, it } from 'vitest';
import { addMember, testContext } from '../../testing/fixtures.js';
import { placeHold } from '../holds/hold.service.js';
import { lend } from '../loans/loan.service.js';
import { addCopies, copyByBarcode, moveCopy, reportFound, reportLost, withdrawCopy } from './copy.service.js';

describe('copies', () => {
  it('gives every new copy its own barcode', () => {
    const { ctx, book } = testContext();
    const copies = addCopies(ctx, book.id, { count: 2, shelfId: 1, price: 12.5 });
    expect(copies.map((c) => c.barcode)).toEqual(['L01001', 'L01002']);
    expect(copyByBarcode(ctx, ' l01002 ').id).toBe(copies[1].id);
    expect(() => copyByBarcode(ctx, 'nope')).toThrow(/No copy/);
  });

  it('stops when the shelf is full', () => {
    const { ctx, book, copy } = testContext();
    const shelf = ctx.store.shelves.insert({ code: 'B1', floor: 0, description: '', capacity: 1 });
    addCopies(ctx, book.id, { shelfId: shelf.id });
    expect(() => moveCopy(ctx, copy.id, shelf.id)).toThrow(/B1 is full/);
  });

  it('ends the loan of a lost copy and charges its price', () => {
    const { ctx, copy, member } = testContext();
    const loan = lend(ctx, member.id, copy.barcode);
    expect(() => withdrawCopy(ctx, copy.id)).toThrow(/on loan/);
    reportLost(ctx, copy.id);
    expect(loan.returnedOn).toBe('2026-12-01');
    expect(ctx.store.fines.all()).toMatchObject([{ memberId: member.id, reason: 'lost', amount: 18 }]);
  });

  it('gives a found copy to the member who waits for it', () => {
    const { ctx, copy, book, member } = testContext();
    lend(ctx, addMember(ctx, 'Bob').id, copy.barcode);
    placeHold(ctx, member.id, book.id);
    reportLost(ctx, copy.id);
    expect(reportFound(ctx, copy.id).status).toBe('on-hold');
    expect(ctx.store.holds.get(1).status).toBe('ready');
    expect(() => reportFound(ctx, copy.id)).toThrow(/not lost/);
  });
});
