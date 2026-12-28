import { today, type Context } from '../../context.js';
import { addMonths } from '../../lib/dates.js';
import { conflict, invalid } from '../../lib/errors.js';
import { Input } from '../../lib/input.js';
import { record } from '../activity/activity.service.js';
import { balanceOf } from '../fines/fine.service.js';
import { MEMBER_TYPES, type Member, type MemberListItem, type MemberState } from './member.model.js';

export const MEMBERSHIP_MONTHS = 12;

export const stateOf = (ctx: Context, member: Member): MemberState =>
  member.blockedReason !== null ? 'blocked' : member.expiresOn < today(ctx) ? 'expired' : 'active';

export function toMemberItem(ctx: Context, member: Member): MemberListItem {
  const loans = ctx.store.loans.where((l) => l.memberId === member.id && l.returnedOn === null);
  return {
    ...member,
    state: stateOf(ctx, member),
    loans: loans.length,
    late: loans.filter((l) => l.dueOn < today(ctx)).length,
    owes: balanceOf(ctx, member.id),
  };
}

export interface MemberFilter {
  search?: string;
  state?: string;
  type?: string;
}

/** Members by name; the search looks at the name, the card number and the e-mail address. */
export function listMembers(ctx: Context, filter: MemberFilter): MemberListItem[] {
  const needle = (filter.search ?? '').trim().toLowerCase();
  return ctx.store.members
    .where((m) => [m.name, m.cardNumber, m.email].some((value) => value.toLowerCase().includes(needle)))
    .filter((m) => !filter.type || m.type === filter.type)
    .map((m) => toMemberItem(ctx, m))
    .filter((m) => !filter.state || m.state === filter.state)
    .sort((a, b) => a.name.localeCompare(b.name));
}

function read(ctx: Context, body: unknown, id?: number) {
  const input = new Input(body);
  const email = input.text('email', 'The e-mail address', 120).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw invalid('This is not a valid e-mail address.');
  if (ctx.store.members.first((m) => m.id !== id && m.email === email)) {
    throw conflict('Another member uses this e-mail address.');
  }
  return {
    name: input.text('name', 'The name', 100),
    email,
    phone: input.optionalText('phone', 'The phone number', 30),
    type: input.oneOf('type', 'The type', MEMBER_TYPES, 'adult'),
    notes: input.optionalText('notes', 'The notes', 1000),
  };
}

/** A new member gets the next card number and a membership of a year. */
export function registerMember(ctx: Context, body: unknown): Member {
  const data = read(ctx, body);
  const last = Math.max(0, ...ctx.store.members.all().map((m) => Number(m.cardNumber.replace(/\D/g, ''))));
  const member = ctx.store.members.insert({
    ...data,
    cardNumber: `C${String(last + 1).padStart(4, '0')}`,
    joinedOn: today(ctx),
    expiresOn: addMonths(today(ctx), MEMBERSHIP_MONTHS),
    blockedReason: null,
  });
  record(ctx, 'members', `${member.name} became a member (${member.cardNumber})`);
  return member;
}

export const updateMember = (ctx: Context, id: number, body: unknown): Member =>
  Object.assign(ctx.store.members.get(id), read(ctx, body, id));

/** Extends the membership by a year: from the old end date, or from today when it ended already. */
export function renewMembership(ctx: Context, id: number): Member {
  const member = ctx.store.members.get(id);
  const from = member.expiresOn > today(ctx) ? member.expiresOn : today(ctx);
  if (from > addMonths(today(ctx), 2)) throw conflict('The membership can be renewed from two months before the end.');
  member.expiresOn = addMonths(from, MEMBERSHIP_MONTHS);
  record(ctx, 'members', `Membership of ${member.name} renewed until ${member.expiresOn}`);
  return member;
}

export function blockMember(ctx: Context, id: number, reason: string): Member {
  const member = ctx.store.members.get(id);
  member.blockedReason = reason;
  record(ctx, 'members', `${member.name} blocked: ${reason}`);
  return member;
}

export function unblockMember(ctx: Context, id: number): Member {
  const member = ctx.store.members.get(id);
  member.blockedReason = null;
  record(ctx, 'members', `${member.name} can borrow again`);
  return member;
}

/** Ends a membership. Everything must be returned and paid; the history of loans stays for the reports. */
export function removeMember(ctx: Context, id: number): void {
  const member = toMemberItem(ctx, ctx.store.members.get(id));
  if (member.loans > 0) throw conflict(`${member.name} still has ${member.loans} book(s) at home.`);
  if (member.owes > 0) throw conflict(`${member.name} still owes € ${member.owes.toFixed(2)}.`);
  if (ctx.store.holds.first((h) => h.memberId === id && h.status === 'ready')) {
    throw conflict(`A book is waiting for ${member.name} at the desk.`);
  }
  ctx.store.holds.removeWhere((h) => h.memberId === id);
  ctx.store.messages.removeWhere((m) => m.memberId === id);
  ctx.store.reviews.removeWhere((r) => r.memberId === id);
  ctx.store.lists.removeWhere((l) => l.ownerId === id);
  for (const event of ctx.store.events.all()) {
    event.registrations = event.registrations.filter((r) => r.memberId !== id);
  }
  for (const club of ctx.store.clubs.all()) club.memberIds = club.memberIds.filter((m) => m !== id);
  ctx.store.members.remove(id);
  record(ctx, 'members', `${member.name} is no longer a member`);
}
