import { describe, expect, it } from 'vitest';
import { addBook, addCopy, addMember, testContext } from '../../testing/fixtures.js';
import { addFine } from '../fines/fine.service.js';
import { placeHold } from '../holds/hold.service.js';
import { blockMember } from '../members/member.service.js';
import { lend, listOpenLoans, loansOfMember, renewAll, renewLoan, returnCopy } from './loan.service.js';

describe('lending', () => {
  it('lends a copy for the number of days of the member type', () => {
    const { ctx, member, copy } = testContext();
    expect(lend(ctx, member.id, copy.barcode).dueOn).toBe('2026-12-22');
    expect(copy.status).toBe('on-loan');
    expect(() => lend(ctx, member.id, copy.barcode)).toThrow(/on loan already/);
  });

  it('refuses a blocked or expired member, and one who owes too much', () => {
    const { ctx, member, copy } = testContext();
    const expired = addMember(ctx, 'Dirk', { expiresOn: '2026-11-30' });
    const debtor = addMember(ctx, 'Eve');
    addFine(ctx, { memberId: debtor.id, loanId: null, reason: 'damage', amount: 10.01, note: '' });
    blockMember(ctx, member.id, 'Lost card');
    expect(() => lend(ctx, member.id, copy.barcode)).toThrow(/blocked: Lost card/);
    expect(() => lend(ctx, expired.id, copy.barcode)).toThrow(/ended on 2026-11-30/);
    expect(() => lend(ctx, debtor.id, copy.barcode)).toThrow(/€ 10.01/);
  });

  it('stops at the maximum number of books', () => {
    const { ctx, member, book, copy } = testContext();
    ctx.store.settings.rules.adult.maxLoans = 1;
    lend(ctx, member.id, copy.barcode);
    expect(() => lend(ctx, member.id, addCopy(ctx, book.id).barcode)).toThrow(/the maximum/);
  });
});

describe('returning', () => {
  it('adds a fine per day late, up to the maximum', () => {
    const { ctx, member, copy, goTo } = testContext();
    lend(ctx, member.id, copy.barcode);
    goTo('2026-12-27');
    expect(returnCopy(ctx, copy.barcode).fine?.amount).toBe(1);
    lend(ctx, member.id, copy.barcode);
    goTo('2027-06-01');
    expect(returnCopy(ctx, copy.barcode).fine?.amount).toBe(8);
  });

  it('keeps the book at the desk for the first who waits', () => {
    const { ctx, member, book, copy } = testContext();
    const bob = addMember(ctx, 'Bob');
    lend(ctx, member.id, copy.barcode);
    placeHold(ctx, bob.id, book.id);
    expect(returnCopy(ctx, copy.barcode).keptFor?.memberName).toBe('Bob');
    expect(() => lend(ctx, member.id, copy.barcode)).toThrow(/kept for Bob/);
    lend(ctx, bob.id, copy.barcode);
    expect(ctx.store.holds.get(1).status).toBe('collected');
  });

  it('saves the condition and adds a fine for damage', () => {
    const { ctx, member, copy } = testContext();
    lend(ctx, member.id, copy.barcode);
    const { fine, damageFine } = returnCopy(ctx, copy.barcode, { condition: 'damaged', damageAmount: 6 });
    expect(copy.condition).toBe('damaged');
    expect(fine).toBeNull();
    expect(damageFine).toMatchObject({ reason: 'damage', amount: 6, note: 'The Quiet Harbour' });
  });

  it('refuses a copy that is not on loan', () => {
    const { ctx, copy } = testContext();
    expect(() => returnCopy(ctx, copy.barcode)).toThrow(/not on loan/);
  });
});

describe('renewing', () => {
  it('counts from today, a limited number of times', () => {
    const { ctx, member, copy, goTo } = testContext();
    const loan = lend(ctx, member.id, copy.barcode);
    goTo('2026-12-15');
    expect(renewLoan(ctx, loan.id).dueOn).toBe('2027-01-05');
    renewLoan(ctx, loan.id);
    expect(() => renewLoan(ctx, loan.id)).toThrow(/again/);
  });

  it('is not possible when late or when somebody waits', () => {
    const { ctx, member, book, copy, goTo } = testContext();
    const loan = lend(ctx, member.id, copy.barcode);
    placeHold(ctx, addMember(ctx, 'Bob').id, book.id);
    expect(() => renewLoan(ctx, loan.id)).toThrow(/Somebody waits/);
    goTo('2026-12-23');
    expect(() => renewLoan(ctx, loan.id)).toThrow(/late/);
  });
});

describe('renewing everything', () => {
  it('renews what is possible and explains the rest', () => {
    const { ctx, member, book, copy } = testContext();
    const wanted = lend(ctx, member.id, copy.barcode);
    const other = addBook(ctx, 'Other');
    const loan = lend(ctx, member.id, addCopy(ctx, other.id).barcode);
    placeHold(ctx, addMember(ctx, 'Bob').id, book.id);
    expect(renewAll(ctx, member.id)).toEqual({
      renewed: 1,
      skipped: [{ title: 'The Quiet Harbour', reason: 'Somebody waits for this book.' }],
    });
    expect([wanted.renewals, loan.renewals]).toEqual([0, 1]);
  });
});

describe('lists', () => {
  it('shows late loans and splits the loans of a member', () => {
    const { ctx, member, book, copy, goTo } = testContext();
    lend(ctx, member.id, copy.barcode);
    returnCopy(ctx, copy.barcode);
    lend(ctx, member.id, addCopy(ctx, book.id).barcode);
    expect(listOpenLoans(ctx, true)).toHaveLength(0);
    goTo('2026-12-24');
    expect(listOpenLoans(ctx, true)).toMatchObject([{ daysLate: 2, memberName: 'Ann Baker', canRenew: false }]);
    const { open, history } = loansOfMember(ctx, member.id);
    expect([open.length, history.length]).toEqual([1, 1]);
  });
});
