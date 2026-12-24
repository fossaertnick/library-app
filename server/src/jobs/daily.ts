import type { Context } from '../context.js';
import { expireHolds } from '../modules/holds/hold.service.js';
import { sendReminders } from '../modules/messages/message.service.js';

/** The work that has to happen every day; running it twice does no harm. */
export function runDailyTasks(ctx: Context): { expiredHolds: number; reminders: number } {
  return { expiredHolds: expireHolds(ctx), reminders: sendReminders(ctx) };
}
