import { today, type Context } from '../../context.js';
import { addDays } from '../../lib/dates.js';
import { invalid } from '../../lib/errors.js';
import { Input } from '../../lib/input.js';
import { record } from '../activity/activity.service.js';
import { MEMBER_TYPES } from '../members/member.model.js';
import type { Message, MessageKind } from './message.model.js';

export function sendMessage(
  ctx: Context,
  memberId: number,
  kind: MessageKind,
  subject: string,
  body: string,
  reference: string | null = null,
): Message {
  return ctx.store.messages.insert({
    memberId,
    kind,
    subject,
    body,
    sentAt: ctx.now().toISOString(),
    readAt: null,
    reference,
  });
}

/** Reminds members of books that are due soon or late: once before the due date and once after it. */
export function sendReminders(ctx: Context): number {
  const soon = addDays(today(ctx), ctx.store.settings.reminderDaysBefore);
  let sent = 0;
  for (const loan of ctx.store.loans.where((l) => l.returnedOn === null && l.dueOn <= soon)) {
    const late = loan.dueOn < today(ctx);
    const reference = `${late ? 'late' : 'soon'}:${loan.id}:${loan.dueOn}`;
    if (ctx.store.messages.first((m) => m.reference === reference)) continue;
    const title = ctx.store.books.get(ctx.store.copies.get(loan.copyId).bookId).title;
    const subject = late ? `"${title}" is late` : `"${title}" is due on ${loan.dueOn}`;
    const body = late ? 'Please bring it back; the fine goes up every day.' : 'Bring it back or renew the loan in time.';
    sendMessage(ctx, loan.memberId, 'reminder', subject, body, reference);
    sent++;
  }
  return sent;
}

/** A message to one member, to all members of a type, or to everybody. */
export function sendToMembers(ctx: Context, body: unknown): { sent: number } {
  const input = new Input(body);
  const subject = input.text('subject', 'The subject', 120);
  const text = input.text('body', 'The message', 2000);
  const memberId = input.optionalInt('memberId', 'The member', 1, Number.MAX_SAFE_INTEGER);
  const type = input.optionalText('type', 'The type');
  if (type && !MEMBER_TYPES.includes(type as (typeof MEMBER_TYPES)[number])) throw invalid('This type does not exist.');

  const members =
    memberId !== null ? [ctx.store.members.get(memberId)] : ctx.store.members.where((m) => !type || m.type === type);
  for (const member of members) sendMessage(ctx, member.id, 'general', subject, text);
  record(ctx, 'members', `Message "${subject}" sent to ${members.length} member(s)`);
  return { sent: members.length };
}

export function listMessages(ctx: Context, filter: { memberId?: number; kind?: string }) {
  return ctx.store.messages
    .where((m) => (filter.memberId === undefined || m.memberId === filter.memberId) && (!filter.kind || m.kind === filter.kind))
    .reverse()
    .map((m) => ({ ...m, memberName: ctx.store.members.get(m.memberId).name }));
}

export function markRead(ctx: Context, id: number): Message {
  const message = ctx.store.messages.get(id);
  message.readAt ??= ctx.now().toISOString();
  return message;
}
