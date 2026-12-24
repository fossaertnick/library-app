import type { Context } from '../../context.js';
import type { ActivityArea, ActivityEntry } from './activity.model.js';

export const PAGE_SIZE = 25;

export function record(ctx: Context, area: ActivityArea, text: string): void {
  ctx.store.activity.insert({ at: ctx.now().toISOString(), area, text });
}

export interface ActivityPage {
  entries: ActivityEntry[];
  total: number;
  pages: number;
}

/** The newest entries first, optionally of one area, one page at a time. */
export function listActivity(ctx: Context, area: string | undefined, page: number): ActivityPage {
  const entries = ctx.store.activity.where((entry) => !area || entry.area === area).reverse();
  const start = (Math.max(1, page) - 1) * PAGE_SIZE;
  return {
    entries: entries.slice(start, start + PAGE_SIZE),
    total: entries.length,
    pages: Math.max(1, Math.ceil(entries.length / PAGE_SIZE)),
  };
}
