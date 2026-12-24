import { today, type Context } from '../../context.js';
import { addDays } from '../../lib/dates.js';
import { listAnnouncements } from '../announcements/announcement.service.js';
import { isClosed } from '../calendar/calendar.service.js';
import { listEvents } from '../events/event.service.js';

/** What the staff has to know at the start of the day. */
export function dashboard(ctx: Context) {
  const day = today(ctx);
  const { loans, holds, reviews, suggestions, members, orders } = ctx.store;
  const open = loans.where((l) => l.returnedOn === null);
  return {
    libraryName: ctx.store.settings.libraryName,
    date: day,
    isClosed: isClosed(ctx, day),
    lentToday: loans.where((l) => l.loanedOn === day).length,
    returnedToday: loans.where((l) => l.returnedOn === day).length,
    openLoans: open.length,
    dueToday: open.filter((l) => l.dueOn === day).length,
    late: open.filter((l) => l.dueOn < day).length,
    readyHolds: holds.where((h) => h.status === 'ready').length,
    pendingReviews: reviews.where((r) => r.status === 'pending').length,
    openSuggestions: suggestions.where((s) => s.status === 'open').length,
    openOrders: orders.where((o) => o.status === 'sent').length,
    expiringMembers: members.where((m) => m.expiresOn >= day && m.expiresOn <= addDays(day, 30)).length,
    announcements: listAnnouncements(ctx, true),
    nextEvents: listEvents(ctx, false)
      .filter((e) => !e.isCancelled)
      .slice(0, 3)
      .map(({ id, title, date, start, registeredCount, capacity }) => ({ id, title, date, start, registeredCount, capacity })),
  };
}
