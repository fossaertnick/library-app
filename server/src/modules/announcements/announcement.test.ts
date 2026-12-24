import { describe, expect, it } from 'vitest';
import { testContext } from '../../testing/fixtures.js';
import { listAnnouncements, saveAnnouncement } from './announcement.service.js';

describe('announcements', () => {
  it('shows current news, pinned first', () => {
    const { ctx } = testContext();
    const add = (title: string, data = {}) => saveAnnouncement(ctx, { title, body: 'Text', ...data });
    add('Old', { from: '2026-10-01', until: '2026-10-31' });
    add('Later', { from: '2027-01-01' });
    add('Pinned', { from: '2026-11-01', isPinned: true });
    add('Today');
    expect(listAnnouncements(ctx, true).map((a) => a.title)).toEqual(['Pinned', 'Today']);
    expect(listAnnouncements(ctx, false)).toHaveLength(4);
  });

  it('refuses a last day before the first', () => {
    const { ctx } = testContext();
    expect(() => saveAnnouncement(ctx, { title: 'a', body: 'b', until: '2026-11-01' })).toThrow(/before/);
  });
});
