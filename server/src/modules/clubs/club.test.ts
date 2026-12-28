import { describe, expect, it } from 'vitest';
import { addMember, testContext } from '../../testing/fixtures.js';
import { removeMember } from '../members/member.service.js';
import { cancelMeeting, getClub, joinClub, listClubs, planMeeting, saveClub } from './club.service.js';

function withClub() {
  const base = testContext();
  const club = saveClub(base.ctx, { name: 'Night readers', maxMembers: 2 });
  joinClub(base.ctx, club.id, base.member.id);
  return { ...base, club };
}

describe('book clubs', () => {
  it('takes active members until it is full', () => {
    const { ctx, club, member } = withClub();
    expect(() => joinClub(ctx, club.id, member.id)).toThrow(/already/);
    expect(() => joinClub(ctx, club.id, addMember(ctx, 'Dirk', { expiresOn: '2026-01-01' }).id)).toThrow(/not active/);
    joinClub(ctx, club.id, addMember(ctx, 'Bob').id);
    expect(() => joinClub(ctx, club.id, addMember(ctx, 'Cleo').id)).toThrow(/full/);
    expect(() => saveClub(ctx, { name: 'Night readers', maxMembers: 1 }, club.id)).toThrow();
  });

  it('plans a meeting on an open day and tells the members what to read', () => {
    const { ctx, club, book } = withClub();
    const meeting = { start: '19:30', bookId: book.id };
    expect(() => planMeeting(ctx, club.id, { ...meeting, date: '2026-12-01' })).toThrow(/later day/);
    expect(() => planMeeting(ctx, club.id, { ...meeting, date: '2026-12-06' })).toThrow(/closed/);
    planMeeting(ctx, club.id, { ...meeting, date: '2026-12-10' });
    expect(listClubs(ctx)[0].next).toMatchObject({ date: '2026-12-10', title: 'The Quiet Harbour' });
    expect(ctx.store.messages.all()[0].subject).toBe('Night readers reads "The Quiet Harbour"');
  });

  it('tells the members about a cancelled meeting, but not about a past one', () => {
    const { ctx, club, book, goTo } = withClub();
    const first = planMeeting(ctx, club.id, { date: '2026-12-10', start: '19:30', bookId: book.id });
    const second = planMeeting(ctx, club.id, { date: '2026-12-17', start: '19:30', bookId: book.id });
    goTo('2026-12-11');
    cancelMeeting(ctx, club.id, first.id);
    expect(ctx.store.messages.all()).toHaveLength(2);
    cancelMeeting(ctx, club.id, second.id);
    expect(ctx.store.messages.all()).toHaveLength(3);
    expect(getClub(ctx, club.id).next).toBeNull();
  });

  it('forgets a member who leaves the library', () => {
    const { ctx, club, member } = withClub();
    removeMember(ctx, member.id);
    expect(getClub(ctx, club.id).members).toEqual([]);
  });
});
