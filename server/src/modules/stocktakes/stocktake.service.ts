import { today, type Context } from '../../context.js';
import { conflict } from '../../lib/errors.js';
import { record } from '../activity/activity.service.js';
import type { Copy } from '../copies/copy.model.js';
import { copyByBarcode, reportLost } from '../copies/copy.service.js';
import { copiesOnShelf } from '../shelves/shelf.service.js';
import type { Stocktake } from './stocktake.model.js';

export function startStocktake(ctx: Context, shelfId: number): Stocktake {
  const shelf = ctx.store.shelves.get(shelfId);
  if (ctx.store.stocktakes.first((s) => s.shelfId === shelfId && s.finishedOn === null)) {
    throw conflict(`Shelf ${shelf.code} is being checked already.`);
  }
  return ctx.store.stocktakes.insert({ shelfId, startedOn: today(ctx), finishedOn: null, scanned: [] });
}

const withTitle = (ctx: Context, copy: Copy) => ({
  id: copy.id,
  barcode: copy.barcode,
  title: ctx.store.books.get(copy.bookId).title,
  status: copy.status,
});

/** What was found, what should be there but was not scanned, and what stands on the wrong shelf. */
export function stocktakeResult(ctx: Context, id: number) {
  const stocktake = ctx.store.stocktakes.get(id);
  const scanned = stocktake.scanned.map((barcode) => copyByBarcode(ctx, barcode));
  const expected = copiesOnShelf(ctx, stocktake.shelfId).filter((c) => c.status === 'available');
  const names = (copies: Copy[]) => copies.map((c) => withTitle(ctx, c));
  return {
    ...stocktake,
    shelfCode: ctx.store.shelves.find(stocktake.shelfId)?.code ?? 'Removed shelf',
    found: names(scanned.filter((c) => c.shelfId === stocktake.shelfId)),
    missing: names(expected.filter((c) => !stocktake.scanned.includes(c.barcode))),
    misplaced: names(scanned.filter((c) => c.shelfId !== stocktake.shelfId)),
  };
}

export function scan(ctx: Context, id: number, barcode: string): Stocktake {
  const stocktake = ctx.store.stocktakes.get(id);
  if (stocktake.finishedOn !== null) throw conflict('This check is finished.');
  const copy = copyByBarcode(ctx, barcode);
  if (stocktake.scanned.includes(copy.barcode)) throw conflict(`${copy.barcode} was scanned already.`);
  stocktake.scanned.push(copy.barcode);
  return stocktake;
}

/** Finishes the check. With "reportMissing" every missing copy is reported as lost. */
export function finishStocktake(ctx: Context, id: number, reportMissing: boolean): Stocktake {
  const stocktake = ctx.store.stocktakes.get(id);
  if (stocktake.finishedOn !== null) throw conflict('This check is finished.');
  const { missing, shelfCode } = stocktakeResult(ctx, id);
  if (reportMissing) for (const copy of missing) reportLost(ctx, copy.id);
  stocktake.finishedOn = today(ctx);
  record(ctx, 'catalogue', `Shelf ${shelfCode} checked: ${missing.length} missing`);
  return stocktake;
}

export const listStocktakes = (ctx: Context) =>
  ctx.store.stocktakes
    .where(() => true)
    .reverse()
    .map((s) => ({
      ...s,
      shelfCode: ctx.store.shelves.find(s.shelfId)?.code ?? 'Removed shelf',
      scannedCount: s.scanned.length,
    }));
