import { describe, expect, it } from 'vitest';
import { addBook, addCopy, testContext } from '../../testing/fixtures.js';
import { lend, returnCopy } from '../loans/loan.service.js';
import { genreReport, loansCsv, loansPerMonth, popularBooks, unusedCopies } from './report.service.js';

describe('reports', () => {
  it('counts loans and returns in their own month', () => {
    const { ctx, member, copy, goTo } = testContext();
    lend(ctx, member.id, copy.barcode);
    goTo('2027-01-10');
    returnCopy(ctx, copy.barcode);
    expect(loansPerMonth(ctx, 2)).toEqual([
      { month: '2026-12', loans: 1, returns: 0 },
      { month: '2027-01', loans: 0, returns: 1 },
    ]);
    expect(loansCsv(ctx).split('\n')[0]).toBe('month,loans,returns');
  });

  it('ranks books and genres on their loans', () => {
    const { ctx, member, copy } = testContext();
    const other = addCopy(ctx, addBook(ctx, 'Other').id);
    for (const c of [copy, copy, other]) {
      lend(ctx, member.id, c.barcode);
      returnCopy(ctx, c.barcode);
    }
    expect(popularBooks(ctx, '2026-01-01').map((b) => [b.title, b.loans])).toEqual([['The Quiet Harbour', 2], ['Other', 1]]);
    expect(genreReport(ctx)).toMatchObject([{ name: 'Novel', books: 1, loans: 2 }]);
  });

  it('lists copies that nobody borrowed for a year', () => {
    const { ctx, book } = testContext();
    const old = addCopy(ctx, book.id, { acquiredOn: '2020-01-01' });
    expect(unusedCopies(ctx)).toEqual([
      { copyId: old.id, barcode: old.barcode, title: 'The Quiet Harbour', lastLoan: null },
    ]);
  });
});
