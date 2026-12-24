import { describe, expect, it } from 'vitest';
import { addCopy, testContext } from '../../testing/fixtures.js';
import { finishStocktake, listStocktakes, scan, startStocktake, stocktakeResult } from './stocktake.service.js';

describe('checking a shelf', () => {
  it('finds missing and misplaced copies; books on loan are not missing', () => {
    const { ctx, book, copy } = testContext();
    const missing = addCopy(ctx, book.id);
    addCopy(ctx, book.id, { status: 'on-loan' });
    const misplaced = addCopy(ctx, book.id, { shelfId: null });
    const check = startStocktake(ctx, 1);
    scan(ctx, check.id, copy.barcode);
    scan(ctx, check.id, misplaced.barcode);
    const result = stocktakeResult(ctx, check.id);
    expect(result.found.map((c) => c.id)).toEqual([copy.id]);
    expect(result.missing.map((c) => c.id)).toEqual([missing.id]);
    expect(result.misplaced.map((c) => c.id)).toEqual([misplaced.id]);
  });

  it('scans every copy once and runs once per shelf', () => {
    const { ctx, copy } = testContext();
    const check = startStocktake(ctx, 1);
    expect(() => startStocktake(ctx, 1)).toThrow(/already/);
    scan(ctx, check.id, copy.barcode);
    expect(() => scan(ctx, check.id, copy.barcode.toLowerCase())).toThrow(/scanned already/);
  });

  it('can report the missing copies as lost', () => {
    const { ctx, copy } = testContext();
    const check = startStocktake(ctx, 1);
    finishStocktake(ctx, check.id, true);
    expect(copy.status).toBe('lost');
    expect(() => scan(ctx, check.id, copy.barcode)).toThrow(/finished/);
    expect(listStocktakes(ctx)).toMatchObject([{ shelfCode: 'A1', finishedOn: '2026-12-01', scannedCount: 0 }]);
  });
});
