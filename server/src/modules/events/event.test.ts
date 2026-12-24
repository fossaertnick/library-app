import { describe, expect, it } from 'vitest';
import { addMember, testContext } from '../../testing/fixtures.js';
import { cancelEvent, createEvent, listEvents, register, toggleAttendance, unregister, updateEvent } from './event.service.js';

const evening = {
  title: 'Poetry evening',
  date: '2026-12-10',
  start: '19:00',
  end: '21:00',
  location: 'Reading room',
  capacity: 1,
};

function fullEvent() {
  const base = testContext();
  const bob = addMember(base.ctx, 'Bob');
  const event = createEvent(base.ctx, evening);
  register(base.ctx, event.id, base.member.id);
  return { ...base, bob, event, waiting: register(base.ctx, event.id, bob.id) };
}

describe('events', () => {
  it('needs a day to come and an end after the start', () => {
    const { ctx } = testContext();
    expect(() => createEvent(ctx, { ...evening, date: '2026-11-30' })).toThrow(/past/);
    expect(() => createEvent(ctx, { ...evening, end: '18:00' })).toThrow(/after the start/);
    expect(() => createEvent(ctx, { ...evening, start: '7 pm' })).toThrow(/time/);
  });

  it('uses a waiting list when it is full', () => {
    const { ctx, event, waiting, member } = fullEvent();
    expect(waiting.status).toBe('waiting');
    expect(() => register(ctx, event.id, member.id)).toThrow(/already/);
    unregister(ctx, event.id, member.id);
    expect(waiting.status).toBe('registered');
    expect(ctx.store.messages.all()).toMatchObject([{ memberId: 2, subject: 'You have a place at "Poetry evening"' }]);
  });

  it('gives places to the waiting list when there are more', () => {
    const { ctx, event, waiting } = fullEvent();
    updateEvent(ctx, event.id, { ...evening, capacity: 5 });
    expect(waiting.status).toBe('registered');
    expect(() => updateEvent(ctx, event.id, evening)).toThrow(/2 members/);
  });

  it('tells everybody about a change or cancellation', () => {
    const { ctx, event, bob } = fullEvent();
    updateEvent(ctx, event.id, { ...evening, start: '18:00' });
    cancelEvent(ctx, event.id);
    expect(ctx.store.messages.where((m) => m.memberId === bob.id).map((m) => m.subject)).toEqual([
      '"Poetry evening" has changed',
      '"Poetry evening" is cancelled',
    ]);
    expect(() => register(ctx, event.id, 1)).toThrow(/cancelled/);
  });

  it('counts who attended from the day itself', () => {
    const { ctx, event, member, goTo } = fullEvent();
    expect(() => toggleAttendance(ctx, event.id, member.id)).toThrow(/not taken place/);
    goTo('2026-12-10');
    expect(toggleAttendance(ctx, event.id, member.id).attended).toBe(true);
    goTo('2026-12-11');
    expect([listEvents(ctx, false).length, listEvents(ctx, true).length]).toEqual([0, 1]);
  });
});
