import { today, type Context } from '../../context.js';
import { conflict, invalid, notFound } from '../../lib/errors.js';
import { Input } from '../../lib/input.js';
import { record } from '../activity/activity.service.js';
import { sendMessage } from '../messages/message.service.js';
import type { LibraryEvent, Registration } from './event.model.js';

const registered = (event: LibraryEvent): Registration[] => event.registrations.filter((r) => r.status === 'registered');

const summary = (event: LibraryEvent) => ({
  ...event,
  registeredCount: registered(event).length,
  waitingCount: event.registrations.length - registered(event).length,
});

/** Upcoming events, the first one on top; or the past ones, the latest on top. */
export function listEvents(ctx: Context, past: boolean) {
  const key = (e: LibraryEvent) => `${e.date} ${e.start}`;
  return ctx.store.events
    .where((e) => (past ? e.date < today(ctx) : e.date >= today(ctx)))
    .sort((a, b) => (past ? key(b).localeCompare(key(a)) : key(a).localeCompare(key(b))))
    .map(summary);
}

export function getEvent(ctx: Context, id: number) {
  const event = ctx.store.events.get(id);
  return {
    ...summary(event),
    registrations: event.registrations.map((r) => ({ ...r, memberName: ctx.store.members.get(r.memberId).name })),
  };
}

function read(ctx: Context, body: unknown) {
  const input = new Input(body);
  const data = {
    title: input.text('title', 'The title', 120),
    description: input.optionalText('description', 'The description', 2000),
    date: input.day('date', 'The date'),
    start: input.time('start', 'The start'),
    end: input.time('end', 'The end'),
    location: input.text('location', 'The place', 80),
    capacity: input.int('capacity', 'The number of places', 1, 500),
  };
  if (data.end <= data.start) throw invalid('The end must be after the start.');
  if (data.date < today(ctx)) throw invalid('An event cannot be planned in the past.');
  return data;
}

export function createEvent(ctx: Context, body: unknown): LibraryEvent {
  const event = ctx.store.events.insert({ ...read(ctx, body), isCancelled: false, registrations: [] });
  record(ctx, 'events', `Event "${event.title}" planned on ${event.date}`);
  return event;
}

/** Changes an event. Everybody who registered hears about another date, time or place. */
export function updateEvent(ctx: Context, id: number, body: unknown): LibraryEvent {
  const event = ctx.store.events.get(id);
  if (event.isCancelled) throw conflict('This event is cancelled.');
  const data = read(ctx, body);
  if (data.capacity < registered(event).length) throw conflict(`${registered(event).length} members are registered already.`);
  const moved = (['date', 'start', 'end', 'location'] as const).some((field) => event[field] !== data[field]);
  Object.assign(event, data);
  if (moved) tellEveryone(ctx, event, `"${event.title}" has changed`, `It is now on ${event.date} at ${event.start}, ${event.location}.`);
  fillPlaces(ctx, event);
  return event;
}

export function cancelEvent(ctx: Context, id: number): LibraryEvent {
  const event = ctx.store.events.get(id);
  if (event.isCancelled) throw conflict('This event is cancelled already.');
  if (event.date < today(ctx)) throw conflict('This event is over.');
  event.isCancelled = true;
  tellEveryone(ctx, event, `"${event.title}" is cancelled`, `The event on ${event.date} does not take place.`);
  record(ctx, 'events', `Event "${event.title}" cancelled`);
  return event;
}

function tellEveryone(ctx: Context, event: LibraryEvent, subject: string, body: string): void {
  for (const registration of event.registrations) sendMessage(ctx, registration.memberId, 'event', subject, body);
}

/** Registers a member, or puts them on the waiting list when the event is full. */
export function register(ctx: Context, id: number, memberId: number): Registration {
  const event = ctx.store.events.get(id);
  const member = ctx.store.members.get(memberId);
  if (event.isCancelled) throw conflict('This event is cancelled.');
  if (event.date < today(ctx)) throw conflict('This event is over.');
  if (event.registrations.some((r) => r.memberId === memberId)) throw conflict(`${member.name} is registered already.`);
  const registration: Registration = {
    memberId,
    registeredAt: ctx.now().toISOString(),
    status: registered(event).length < event.capacity ? 'registered' : 'waiting',
    attended: false,
  };
  event.registrations.push(registration);
  return registration;
}

/** Removes a registration; the first on the waiting list gets the free place. */
export function unregister(ctx: Context, id: number, memberId: number): void {
  const event = ctx.store.events.get(id);
  if (!event.registrations.some((r) => r.memberId === memberId)) throw notFound('This member is not registered.');
  event.registrations = event.registrations.filter((r) => r.memberId !== memberId);
  fillPlaces(ctx, event);
}

function fillPlaces(ctx: Context, event: LibraryEvent): void {
  for (const next of event.registrations.filter((r) => r.status === 'waiting')) {
    if (registered(event).length >= event.capacity) return;
    next.status = 'registered';
    sendMessage(ctx, next.memberId, 'event', `You have a place at "${event.title}"`, `See you on ${event.date} at ${event.start}.`);
  }
}

/** Ticks a member off at the door; possible from the day of the event on. */
export function toggleAttendance(ctx: Context, id: number, memberId: number): Registration {
  const event = ctx.store.events.get(id);
  if (event.date > today(ctx)) throw conflict('The event has not taken place yet.');
  const registration = event.registrations.find((r) => r.memberId === memberId);
  if (!registration) throw notFound('This member is not registered.');
  registration.attended = !registration.attended;
  return registration;
}
