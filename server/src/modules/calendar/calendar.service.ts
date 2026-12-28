import { today, type Context } from '../../context.js';
import { addDays, weekdayOf } from '../../lib/dates.js';
import { conflict, invalid } from '../../lib/errors.js';
import { Input } from '../../lib/input.js';
import { record } from '../activity/activity.service.js';
import { WEEKLY_CLOSED_DAY, type ClosingDay } from './calendar.model.js';

export const isClosed = (ctx: Context, day: string): boolean =>
  weekdayOf(day) === WEEKLY_CLOSED_DAY || ctx.store.closingDays.all().some((c) => c.date === day);

/** The day itself, or the next day the library is open: nothing is ever due on a closed day. */
export function nextOpenDay(ctx: Context, day: string): string {
  let open = day;
  while (isClosed(ctx, open)) open = addDays(open, 1);
  return open;
}

export const upcomingClosingDays = (ctx: Context): ClosingDay[] =>
  ctx.store.closingDays.where((c) => c.date >= today(ctx)).sort((a, b) => a.date.localeCompare(b.date));

/** Adds a closing day. Loans that were due on that day, and holds that had to be collected, move to the next open day. */
export function addClosingDay(ctx: Context, body: unknown): { closingDay: ClosingDay; movedLoans: number } {
  const input = new Input(body);
  const date = input.day('date', 'The date');
  const reason = input.text('reason', 'A reason', 100);
  if (date < today(ctx)) throw invalid('A closing day cannot be in the past.');
  if (weekdayOf(date) === WEEKLY_CLOSED_DAY) throw conflict('The library is always closed on Sunday.');
  if (ctx.store.closingDays.first((c) => c.date === date)) throw conflict('This day is a closing day already.');

  const closingDay = ctx.store.closingDays.insert({ date, reason });
  const due = ctx.store.loans.where((loan) => loan.returnedOn === null && loan.dueOn === date);
  for (const loan of due) loan.dueOn = nextOpenDay(ctx, date);
  const pickups = ctx.store.holds.where((hold) => hold.status === 'ready' && hold.pickupBy === date);
  for (const hold of pickups) hold.pickupBy = nextOpenDay(ctx, date);
  record(ctx, 'settings', `Closed on ${date}: ${reason}`);
  return { closingDay, movedLoans: due.length };
}

export function removeClosingDay(ctx: Context, id: number): void {
  const closingDay = ctx.store.closingDays.get(id);
  ctx.store.closingDays.remove(id);
  record(ctx, 'settings', `Open again on ${closingDay.date}`);
}
