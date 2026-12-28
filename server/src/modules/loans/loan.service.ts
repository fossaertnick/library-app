import { today, type Context } from '../../context.js';
import { addDays, daysBetween } from '../../lib/dates.js';
import { conflict } from '../../lib/errors.js';
import { record } from '../activity/activity.service.js';
import { nextOpenDay } from '../calendar/calendar.service.js';
import type { Condition } from '../copies/copy.model.js';
import { copyByBarcode } from '../copies/copy.service.js';
import { addFine, balanceOf, lateFine } from '../fines/fine.service.js';
import type { Fine } from '../fines/fine.model.js';
import type { Hold } from '../holds/hold.model.js';
import { assignToNextHold } from '../holds/hold.service.js';
import type { Member } from '../members/member.model.js';
import { stateOf } from '../members/member.service.js';
import type { Loan, LoanItem } from './loan.model.js';

const openLoansOf = (ctx: Context, memberId: number): Loan[] =>
  ctx.store.loans.where((loan) => loan.memberId === memberId && loan.returnedOn === null);

/** Why a member cannot borrow at the moment; null when everything is fine. */
export function borrowProblem(ctx: Context, member: Member): string | null {
  const { rules, blockAboveAmount } = ctx.store.settings;
  const state = stateOf(ctx, member);
  if (state === 'blocked') return `${member.name} is blocked: ${member.blockedReason}`;
  if (state === 'expired') return `The membership of ${member.name} ended on ${member.expiresOn}.`;
  const owes = balanceOf(ctx, member.id);
  if (owes > blockAboveAmount) return `${member.name} owes € ${owes.toFixed(2)}. Pay the fines first.`;
  const max = rules[member.type].maxLoans;
  if (openLoansOf(ctx, member.id).length >= max) return `${member.name} has ${max} books already, the maximum.`;
  return null;
}

/** Lends a copy to a member. A copy on hold only goes to the member it waits for. */
export function lend(ctx: Context, memberId: number, barcode: string): Loan {
  const member = ctx.store.members.get(memberId);
  const copy = copyByBarcode(ctx, barcode);
  const book = ctx.store.books.get(copy.bookId);
  const problem = borrowProblem(ctx, member);
  if (problem) throw conflict(problem);
  if (copy.status === 'on-loan') throw conflict(`"${book.title}" is on loan already.`);
  if (copy.status === 'lost' || copy.status === 'withdrawn') throw conflict('This copy is not in the collection.');

  const hold = ctx.store.holds.first((h) => h.copyId === copy.id && h.status === 'ready');
  if (hold && hold.memberId !== memberId) {
    throw conflict(`"${book.title}" is kept for ${ctx.store.members.get(hold.memberId).name}.`);
  }
  if (hold) hold.status = 'collected';

  copy.status = 'on-loan';
  const loan = ctx.store.loans.insert({
    copyId: copy.id,
    memberId,
    loanedOn: today(ctx),
    dueOn: nextOpenDay(ctx, addDays(today(ctx), ctx.store.settings.rules[member.type].loanDays)),
    returnedOn: null,
    renewals: 0,
  });
  record(ctx, 'lending', `"${book.title}" lent to ${member.name} until ${loan.dueOn}`);
  return loan;
}

export interface ReturnResult {
  loan: Loan;
  title: string;
  memberName: string;
  fine: Fine | null;
  damageFine: Fine | null;
  keptFor: { hold: Hold; memberName: string } | null; // the book has to stay at the desk
}

/** What the staff sees when a book comes back. */
export interface ReturnCheck {
  condition?: Condition;
  damageAmount?: number; // what the member pays for damage
}

/** Takes a copy back: adds a fine when it is late or damaged, and keeps it at the desk when somebody waits for it. */
export function returnCopy(ctx: Context, barcode: string, check: ReturnCheck = {}): ReturnResult {
  const copy = copyByBarcode(ctx, barcode);
  const loan = ctx.store.loans.first((l) => l.copyId === copy.id && l.returnedOn === null);
  if (!loan) throw conflict(`Copy ${copy.barcode} is not on loan.`);
  const book = ctx.store.books.get(copy.bookId);
  const member = ctx.store.members.get(loan.memberId);

  loan.returnedOn = today(ctx);
  copy.status = 'available';
  const amount = lateFine(ctx, loan, today(ctx));
  const fine =
    amount > 0
      ? addFine(ctx, { memberId: member.id, loanId: loan.id, reason: 'late', amount, note: book.title })
      : null;
  if (check.condition) copy.condition = check.condition;
  const damageFine = check.damageAmount
    ? addFine(ctx, { memberId: member.id, loanId: loan.id, reason: 'damage', amount: check.damageAmount, note: book.title })
    : null;
  const hold = assignToNextHold(ctx, copy);
  record(ctx, 'lending', `"${book.title}" returned by ${member.name}`);
  return {
    loan,
    title: book.title,
    memberName: member.name,
    fine,
    damageFine,
    keptFor: hold && { hold, memberName: ctx.store.members.get(hold.memberId).name },
  };
}

/** Why a loan cannot be renewed; null when it can. */
export function renewProblem(ctx: Context, loan: Loan): string | null {
  const member = ctx.store.members.get(loan.memberId);
  const bookId = ctx.store.copies.get(loan.copyId).bookId;
  if (loan.returnedOn !== null) return 'This book has been returned.';
  if (loan.dueOn < today(ctx)) return 'This book is late and has to come back first.';
  if (loan.renewals >= ctx.store.settings.rules[member.type].maxRenewals) return 'This loan cannot be renewed again.';
  if (stateOf(ctx, member) !== 'active') return 'The membership is not active.';
  if (ctx.store.holds.first((h) => h.bookId === bookId && h.status === 'waiting')) return 'Somebody waits for this book.';
  return null;
}

/** Renews from today, but never to an earlier day than the current due date. */
export function renewLoan(ctx: Context, id: number): Loan {
  const loan = ctx.store.loans.get(id);
  const problem = renewProblem(ctx, loan);
  if (problem) throw conflict(problem);
  const member = ctx.store.members.get(loan.memberId);
  const due = nextOpenDay(ctx, addDays(today(ctx), ctx.store.settings.rules[member.type].loanDays));
  if (due > loan.dueOn) loan.dueOn = due;
  loan.renewals++;
  record(ctx, 'lending', `Loan of ${member.name} renewed until ${loan.dueOn}`);
  return loan;
}

export interface RenewAllResult {
  renewed: number;
  skipped: { title: string; reason: string }[];
}

/** Renews every open loan of a member; the ones that cannot be renewed stay as they are, with the reason. */
export function renewAll(ctx: Context, memberId: number): RenewAllResult {
  ctx.store.members.get(memberId);
  const result: RenewAllResult = { renewed: 0, skipped: [] };
  for (const loan of openLoansOf(ctx, memberId)) {
    const reason = renewProblem(ctx, loan);
    if (reason) {
      result.skipped.push({ title: toLoanItem(ctx, loan).title, reason });
      continue;
    }
    renewLoan(ctx, loan.id);
    result.renewed++;
  }
  return result;
}

export function toLoanItem(ctx: Context, loan: Loan): LoanItem {
  const copy = ctx.store.copies.get(loan.copyId);
  return {
    ...loan,
    bookId: copy.bookId,
    // a book without copies in use can be removed; its old loans stay
    title: ctx.store.books.find(copy.bookId)?.title ?? 'Removed book',
    barcode: copy.barcode,
    memberName: ctx.store.members.find(loan.memberId)?.name ?? 'Former member',
    daysLate: Math.max(0, daysBetween(loan.dueOn, loan.returnedOn ?? today(ctx))),
    canRenew: loan.returnedOn === null && renewProblem(ctx, loan) === null,
  };
}

/** Open loans, the first to come back on top; "late" gives only those past their due date. */
export function listOpenLoans(ctx: Context, late: boolean): LoanItem[] {
  return ctx.store.loans
    .where((loan) => loan.returnedOn === null && (!late || loan.dueOn < today(ctx)))
    .sort((a, b) => a.dueOn.localeCompare(b.dueOn))
    .map((loan) => toLoanItem(ctx, loan));
}

/** The loans of one member: the open ones first, then the history with the latest on top. */
export function loansOfMember(ctx: Context, memberId: number): { open: LoanItem[]; history: LoanItem[] } {
  ctx.store.members.get(memberId);
  const all = ctx.store.loans.where((loan) => loan.memberId === memberId).map((loan) => toLoanItem(ctx, loan));
  return {
    open: all.filter((l) => l.returnedOn === null).sort((a, b) => a.dueOn.localeCompare(b.dueOn)),
    history: all.filter((l) => l.returnedOn !== null).sort((a, b) => b.returnedOn!.localeCompare(a.returnedOn!)),
  };
}
