import { today, type Context } from '../../context.js';
import { addDays } from '../../lib/dates.js';
import { conflict } from '../../lib/errors.js';
import { record } from '../activity/activity.service.js';
import { nextOpenDay } from '../calendar/calendar.service.js';
import type { Copy } from '../copies/copy.model.js';
import { stateOf } from '../members/member.service.js';
import { sendMessage } from '../messages/message.service.js';
import type { Hold, HoldItem } from './hold.model.js';

const queueOf = (ctx: Context, bookId: number): Hold[] =>
  ctx.store.holds
    .where((h) => h.bookId === bookId && h.status === 'waiting')
    .sort((a, b) => a.placedAt.localeCompare(b.placedAt) || a.id - b.id);

const isOpen = (hold: Hold): boolean => hold.status === 'waiting' || hold.status === 'ready';

/** Puts a member in the queue for a book of which every copy is out. */
export function placeHold(ctx: Context, memberId: number, bookId: number): Hold {
  const member = ctx.store.members.get(memberId);
  const book = ctx.store.books.get(bookId);
  if (stateOf(ctx, member) !== 'active') throw conflict('The membership is not active.');
  const open = ctx.store.holds.where((h) => h.memberId === memberId && isOpen(h));
  if (open.some((h) => h.bookId === bookId)) throw conflict(`${member.name} waits for this book already.`);
  if (open.length >= ctx.store.settings.maxHolds) {
    throw conflict(`A member can wait for ${ctx.store.settings.maxHolds} books at the same time.`);
  }
  const copies = ctx.store.copies.where((c) => c.bookId === bookId);
  if (copies.some((c) => c.status === 'available')) throw conflict(`"${book.title}" is available now.`);
  const hasLoan = ctx.store.loans.first(
    (l) => l.memberId === memberId && l.returnedOn === null && copies.some((c) => c.id === l.copyId),
  );
  if (hasLoan) throw conflict(`${member.name} has this book at home.`);

  const hold = ctx.store.holds.insert({
    bookId,
    memberId,
    placedAt: ctx.now().toISOString(),
    status: 'waiting',
    copyId: null,
    pickupBy: null,
  });
  record(ctx, 'lending', `${member.name} waits for "${book.title}"`);
  return hold;
}

/** Keeps an available copy for the first in the queue and tells that member. Nothing happens without a queue. */
export function assignToNextHold(ctx: Context, copy: Copy): Hold | null {
  const hold = queueOf(ctx, copy.bookId)[0];
  if (!hold) return null;
  hold.status = 'ready';
  hold.copyId = copy.id;
  hold.pickupBy = nextOpenDay(ctx, addDays(today(ctx), ctx.store.settings.holdPickupDays));
  copy.status = 'on-hold';
  const title = ctx.store.books.get(copy.bookId).title;
  sendMessage(ctx, hold.memberId, 'hold', `"${title}" is ready for you`, `Collect it at the desk before ${hold.pickupBy}.`);
  return hold;
}

function release(ctx: Context, hold: Hold): void {
  if (hold.copyId === null) return;
  const copy = ctx.store.copies.get(hold.copyId);
  hold.copyId = null;
  hold.pickupBy = null;
  copy.status = 'available';
  assignToNextHold(ctx, copy);
}

/** Cancels a hold; a copy that was waiting at the desk goes to the next in the queue. */
export function cancelHold(ctx: Context, id: number): Hold {
  const hold = ctx.store.holds.get(id);
  if (!isOpen(hold)) throw conflict('This hold is closed already.');
  hold.status = 'cancelled';
  release(ctx, hold);
  return hold;
}

/** Closes the holds nobody collected in time. Runs every day. */
export function expireHolds(ctx: Context): number {
  const expired = ctx.store.holds.where((h) => h.status === 'ready' && h.pickupBy !== null && h.pickupBy < today(ctx));
  for (const hold of expired) {
    const title = ctx.store.books.get(hold.bookId).title;
    hold.status = 'expired';
    release(ctx, hold);
    sendMessage(ctx, hold.memberId, 'hold', `"${title}" was not collected`, 'Place a new hold if you still want to read it.');
  }
  return expired.length;
}

/** Moves a waiting member to the front of the queue, e.g. for a school exam. */
export function moveToFront(ctx: Context, id: number): Hold {
  const hold = ctx.store.holds.get(id);
  if (hold.status !== 'waiting') throw conflict('This member is not waiting any more.');
  const first = queueOf(ctx, hold.bookId)[0];
  if (first.id === id) return hold;
  hold.placedAt = new Date(Date.parse(first.placedAt) - 1000).toISOString();
  record(ctx, 'lending', `${ctx.store.members.get(hold.memberId).name} moved to the front of the queue`);
  return hold;
}

export function toHoldItem(ctx: Context, hold: Hold): HoldItem {
  const position = queueOf(ctx, hold.bookId).findIndex((h) => h.id === hold.id);
  return {
    ...hold,
    title: ctx.store.books.get(hold.bookId).title,
    memberName: ctx.store.members.get(hold.memberId).name,
    position: position === -1 ? null : position + 1,
    barcode: hold.copyId === null ? null : ctx.store.copies.get(hold.copyId).barcode,
  };
}

/** The open holds: ready at the desk first, then everybody who waits, book by book. */
export function listHolds(ctx: Context, filter: { memberId?: number; bookId?: number }): HoldItem[] {
  return ctx.store.holds
    .where(isOpen)
    .filter((h) => filter.memberId === undefined || h.memberId === filter.memberId)
    .filter((h) => filter.bookId === undefined || h.bookId === filter.bookId)
    .map((h) => toHoldItem(ctx, h))
    .sort(
      (a, b) =>
        Number(b.status === 'ready') - Number(a.status === 'ready') ||
        a.title.localeCompare(b.title) ||
        (a.position ?? 0) - (b.position ?? 0),
    );
}
