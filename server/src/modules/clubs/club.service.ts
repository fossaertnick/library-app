import { today, type Context } from '../../context.js';
import { conflict, invalid, notFound } from '../../lib/errors.js';
import { Input } from '../../lib/input.js';
import { record } from '../activity/activity.service.js';
import { isClosed } from '../calendar/calendar.service.js';
import { stateOf } from '../members/member.service.js';
import { sendMessage } from '../messages/message.service.js';
import type { BookClub, Meeting } from './club.model.js';

const withTitle = (ctx: Context, meeting: Meeting) => ({
  ...meeting,
  title: ctx.store.books.find(meeting.bookId)?.title ?? 'Removed book',
});

/** The first meeting from today on; its book is what the club reads now. */
function nextMeeting(ctx: Context, club: BookClub) {
  const next = club.meetings
    .filter((m) => m.date >= today(ctx))
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  return next ? withTitle(ctx, next) : null;
}

export const listClubs = (ctx: Context) =>
  ctx.store.clubs
    .where(() => true)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((club) => ({ ...club, memberCount: club.memberIds.length, next: nextMeeting(ctx, club) }));

export function getClub(ctx: Context, id: number) {
  const club = ctx.store.clubs.get(id);
  return {
    ...club,
    next: nextMeeting(ctx, club),
    members: club.memberIds.map((memberId) => ({ id: memberId, name: ctx.store.members.get(memberId).name })),
    meetings: [...club.meetings].sort((a, b) => b.date.localeCompare(a.date)).map((m) => withTitle(ctx, m)),
  };
}

export function saveClub(ctx: Context, body: unknown, id?: number): BookClub {
  const input = new Input(body);
  const data = {
    name: input.text('name', 'The name', 80),
    description: input.optionalText('description', 'The description', 500),
    maxMembers: input.int('maxMembers', 'The number of members', 2, 40),
  };
  if (id === undefined) return ctx.store.clubs.insert({ ...data, memberIds: [], meetings: [] });
  const club = ctx.store.clubs.get(id);
  if (data.maxMembers < club.memberIds.length) throw conflict(`This club has ${club.memberIds.length} members.`);
  return Object.assign(club, data);
}

export function joinClub(ctx: Context, id: number, memberId: number): void {
  const club = ctx.store.clubs.get(id);
  const member = ctx.store.members.get(memberId);
  if (club.memberIds.includes(memberId)) throw conflict(`${member.name} is in this club already.`);
  if (stateOf(ctx, member) !== 'active') throw conflict('The membership is not active.');
  if (club.memberIds.length >= club.maxMembers) throw conflict('This club is full.');
  club.memberIds.push(memberId);
}

export function leaveClub(ctx: Context, id: number, memberId: number): void {
  const club = ctx.store.clubs.get(id);
  club.memberIds = club.memberIds.filter((m) => m !== memberId);
}

/** Plans a meeting about a book, on a day the library is open, and tells the members what to read. */
export function planMeeting(ctx: Context, id: number, body: unknown): Meeting {
  const club = ctx.store.clubs.get(id);
  const input = new Input(body);
  const date = input.day('date', 'The date');
  const start = input.time('start', 'The start');
  const book = ctx.store.books.get(input.int('bookId', 'The book', 1, Number.MAX_SAFE_INTEGER));
  if (date <= today(ctx)) throw invalid('Plan a meeting for a later day.');
  if (isClosed(ctx, date)) throw conflict('The library is closed on that day.');
  if (club.meetings.some((m) => m.date === date)) throw conflict('This club meets on that day already.');

  const meeting = { id: Math.max(0, ...club.meetings.map((m) => m.id)) + 1, date, start, bookId: book.id };
  club.meetings.push(meeting);
  for (const memberId of club.memberIds) {
    sendMessage(ctx, memberId, 'event', `${club.name} reads "${book.title}"`, `We meet on ${date} at ${start}.`);
  }
  record(ctx, 'events', `${club.name} meets on ${date} about "${book.title}"`);
  return meeting;
}

/** Takes a meeting out of the calendar; the members hear about it when it had not taken place yet. */
export function cancelMeeting(ctx: Context, id: number, meetingId: number): void {
  const club = ctx.store.clubs.get(id);
  const meeting = club.meetings.find((m) => m.id === meetingId);
  if (!meeting) throw notFound('This meeting does not exist.');
  club.meetings = club.meetings.filter((m) => m.id !== meetingId);
  if (meeting.date < today(ctx)) return;
  for (const memberId of club.memberIds) {
    sendMessage(ctx, memberId, 'event', `${club.name} does not meet`, `The meeting on ${meeting.date} is cancelled.`);
  }
}
