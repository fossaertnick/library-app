import { isoDay } from './lib/dates.js';
import { Store } from './store.js';

/** What every service needs: the data and the clock (the tests pass a fixed moment). */
export interface Context {
  store: Store;
  now: () => Date;
}

export function createContext(now: () => Date = () => new Date()): Context {
  return { store: new Store(), now };
}

/** Today as YYYY-MM-DD. */
export const today = (ctx: Context): string => isoDay(ctx.now());
