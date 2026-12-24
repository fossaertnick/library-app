import { today, type Context } from '../../context.js';
import { addMonths, monthOf } from '../../lib/dates.js';
import { toCsv } from '../../lib/csv.js';

/** Loans and returns per month, for the last months including this one. */
export function loansPerMonth(ctx: Context, months = 12) {
  const names = Array.from({ length: months }, (_, i) => monthOf(addMonths(`${monthOf(today(ctx))}-01`, i - months + 1)));
  const loans = ctx.store.loans.all();
  return names.map((month) => ({
    month,
    loans: loans.filter((l) => monthOf(l.loanedOn) === month).length,
    returns: loans.filter((l) => l.returnedOn !== null && monthOf(l.returnedOn) === month).length,
  }));
}

/** The books lent most often since a day. */
export function popularBooks(ctx: Context, since: string, limit = 10) {
  const counts = new Map<number, number>();
  for (const loan of ctx.store.loans.where((l) => l.loanedOn >= since)) {
    const { bookId } = ctx.store.copies.get(loan.copyId);
    counts.set(bookId, (counts.get(bookId) ?? 0) + 1);
  }
  return [...counts]
    .filter(([bookId]) => ctx.store.books.find(bookId))
    .map(([bookId, loans]) => ({ bookId, title: ctx.store.books.get(bookId).title, loans }))
    .sort((a, b) => b.loans - a.loans || a.title.localeCompare(b.title))
    .slice(0, limit);
}

/** Per genre how many books there are and how often they were lent. */
export function genreReport(ctx: Context) {
  const loansOf = (bookIds: Set<number>) =>
    ctx.store.loans.where((l) => bookIds.has(ctx.store.copies.get(l.copyId).bookId)).length;
  return ctx.store.genres
    .where(() => true)
    .map((genre) => {
      const ids = new Set(ctx.store.books.where((b) => b.genreId === genre.id).map((b) => b.id));
      return { genreId: genre.id, name: genre.name, color: genre.color, books: ids.size, loans: loansOf(ids) };
    })
    .sort((a, b) => b.loans - a.loans);
}

/** Copies nobody borrowed for a year (or never): candidates to withdraw. */
export function unusedCopies(ctx: Context) {
  const limit = addMonths(today(ctx), -12);
  return ctx.store.copies
    .where((c) => c.status === 'available' && c.acquiredOn < limit)
    .map((copy) => {
      const last = ctx.store.loans.where((l) => l.copyId === copy.id).map((l) => l.loanedOn).sort().at(-1) ?? null;
      return { copyId: copy.id, barcode: copy.barcode, title: ctx.store.books.get(copy.bookId).title, lastLoan: last };
    })
    .filter((row) => row.lastLoan === null || row.lastLoan < limit)
    .sort((a, b) => (a.lastLoan ?? '').localeCompare(b.lastLoan ?? ''));
}

export const loansCsv = (ctx: Context): string =>
  toCsv(['month', 'loans', 'returns'], loansPerMonth(ctx).map((row) => [row.month, row.loans, row.returns]));
