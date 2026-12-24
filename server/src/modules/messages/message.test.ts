import { describe, expect, it } from 'vitest';
import { addMember, testContext } from '../../testing/fixtures.js';
import { lend } from '../loans/loan.service.js';
import { listMessages, markRead, sendReminders, sendToMembers } from './message.service.js';

describe('messages', () => {
  it('reminds once before the due date and once after it', () => {
    const { ctx, member, copy, goTo } = testContext();
    lend(ctx, member.id, copy.barcode);
    expect(sendReminders(ctx)).toBe(0);
    goTo('2026-12-19');
    expect([sendReminders(ctx), sendReminders(ctx)]).toEqual([1, 0]);
    goTo('2026-12-23');
    expect([sendReminders(ctx), sendReminders(ctx)]).toEqual([1, 0]);
    expect(listMessages(ctx, { kind: 'reminder' }).map((m) => m.subject)).toEqual([
      '"The Quiet Harbour" is late',
      '"The Quiet Harbour" is due on 2026-12-22',
    ]);
  });

  it('goes to one member, a type or everybody', () => {
    const { ctx, member } = testContext();
    addMember(ctx, 'Sam', { type: 'student' });
    const message = { subject: 'Hello', body: 'New opening hours.' };
    expect(sendToMembers(ctx, message).sent).toBe(2);
    expect(sendToMembers(ctx, { ...message, type: 'student' }).sent).toBe(1);
    expect(sendToMembers(ctx, { ...message, memberId: member.id }).sent).toBe(1);
    expect(() => sendToMembers(ctx, { ...message, type: 'robot' })).toThrow(/type/);
  });

  it('keeps the first moment a message was read', () => {
    const { ctx, goTo } = testContext();
    sendToMembers(ctx, { subject: 'a', body: 'b' });
    const first = markRead(ctx, 1).readAt;
    goTo('2026-12-05');
    expect(markRead(ctx, 1).readAt).toBe(first);
  });
});
