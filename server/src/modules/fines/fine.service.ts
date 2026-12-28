import { today, type Context } from '../../context.js';
import { daysBetween } from '../../lib/dates.js';
import { conflict } from '../../lib/errors.js';
import { Input } from '../../lib/input.js';
import { record } from '../activity/activity.service.js';
import type { Loan } from '../loans/loan.model.js';
import { FINE_REASONS, type Fine } from './fine.model.js';

const cents = (amount: number): number => Math.round(amount * 100) / 100;
const isOpen = (fine: Fine): boolean => fine.paidOn === null && fine.waivedOn === null;

/** The fine of a loan that comes back on a day: an amount per day late, up to the maximum. */
export function lateFine(ctx: Context, loan: Loan, day: string): number {
  const days = Math.max(0, daysBetween(loan.dueOn, day));
  return cents(Math.min(days * ctx.store.settings.finePerDay, ctx.store.settings.maxFinePerLoan));
}

export function addFine(ctx: Context, data: Pick<Fine, 'memberId' | 'loanId' | 'reason' | 'amount' | 'note'>): Fine {
  return ctx.store.fines.insert({ ...data, createdOn: today(ctx), paidOn: null, waivedOn: null, waivedReason: null });
}

/** A fine added by hand at the desk, e.g. for a damaged book. */
export function addManualFine(ctx: Context, body: unknown): Fine {
  const input = new Input(body);
  const member = ctx.store.members.get(input.int('memberId', 'The member', 1, Number.MAX_SAFE_INTEGER));
  const fine = addFine(ctx, {
    memberId: member.id,
    loanId: null,
    reason: input.oneOf('reason', 'The reason', FINE_REASONS),
    amount: input.amount('amount', 'The amount', 500),
    note: input.optionalText('note', 'The note', 200),
  });
  record(ctx, 'members', `Fine of € ${fine.amount.toFixed(2)} for ${member.name}`);
  return fine;
}

export const balanceOf = (ctx: Context, memberId: number): number =>
  cents(ctx.store.fines.where((f) => f.memberId === memberId && isOpen(f)).reduce((sum, f) => sum + f.amount, 0));

function openFine(ctx: Context, id: number): Fine {
  const fine = ctx.store.fines.get(id);
  if (!isOpen(fine)) throw conflict('This fine is settled already.');
  return fine;
}

export function payFine(ctx: Context, id: number): Fine {
  const fine = openFine(ctx, id);
  fine.paidOn = today(ctx);
  record(ctx, 'members', `Fine of € ${fine.amount.toFixed(2)} paid by ${ctx.store.members.get(fine.memberId).name}`);
  return fine;
}

export function payAll(ctx: Context, memberId: number): { paid: number; amount: number } {
  const amount = balanceOf(ctx, memberId);
  const fines = ctx.store.fines.where((f) => f.memberId === memberId && isOpen(f));
  if (fines.length === 0) throw conflict('There is nothing to pay.');
  for (const fine of fines) fine.paidOn = today(ctx);
  record(ctx, 'members', `All fines paid by ${ctx.store.members.get(memberId).name}: € ${amount.toFixed(2)}`);
  return { paid: fines.length, amount };
}

/** Lets a member off a fine; the reason stays with the fine. */
export function waiveFine(ctx: Context, id: number, reason: string): Fine {
  const fine = openFine(ctx, id);
  fine.waivedOn = today(ctx);
  fine.waivedReason = reason;
  const { name } = ctx.store.members.get(fine.memberId);
  record(ctx, 'members', `Fine of € ${fine.amount.toFixed(2)} waived for ${name}: ${reason}`);
  return fine;
}

export function listFines(ctx: Context, filter: { memberId?: number; open: boolean }) {
  return ctx.store.fines
    .where((f) => (filter.memberId === undefined || f.memberId === filter.memberId) && (!filter.open || isOpen(f)))
    .reverse()
    .map((f) => ({ ...f, memberName: ctx.store.members.find(f.memberId)?.name ?? 'Former member' }));
}
