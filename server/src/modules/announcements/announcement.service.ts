import { today, type Context } from '../../context.js';
import { invalid } from '../../lib/errors.js';
import { Input } from '../../lib/input.js';
import type { Announcement } from './announcement.model.js';

const order = (a: Announcement, b: Announcement) =>
  Number(b.isPinned) - Number(a.isPinned) || b.from.localeCompare(a.from) || b.id - a.id;

export const listAnnouncements = (ctx: Context, onlyCurrent: boolean): Announcement[] =>
  ctx.store.announcements
    .where((a) => !onlyCurrent || (a.from <= today(ctx) && (a.until === null || a.until >= today(ctx))))
    .sort(order);

export function saveAnnouncement(ctx: Context, body: unknown, id?: number): Announcement {
  const input = new Input(body);
  const data = {
    title: input.text('title', 'The title', 120),
    body: input.text('body', 'The text', 2000),
    isPinned: input.flag('isPinned'),
    from: input.optionalDay('from', 'The first day') ?? today(ctx),
    until: input.optionalDay('until', 'The last day'),
  };
  if (data.until !== null && data.until < data.from) throw invalid('The last day comes before the first day.');
  return id === undefined ? ctx.store.announcements.insert(data) : Object.assign(ctx.store.announcements.get(id), data);
}
