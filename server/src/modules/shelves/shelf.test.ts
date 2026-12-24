import { describe, expect, it } from 'vitest';
import { addCopy, testContext } from '../../testing/fixtures.js';
import { deleteShelf, emptyShelf, getShelf, listShelves, saveShelf } from './shelf.service.js';

describe('shelves', () => {
  it('counts the copies that belong on a shelf', () => {
    const { ctx, book } = testContext();
    addCopy(ctx, book.id, { status: 'on-loan' });
    addCopy(ctx, book.id, { status: 'lost' });
    expect(listShelves(ctx)[0].copyCount).toBe(2);
    expect(getShelf(ctx, 1).copies.map((c) => c.title)).toEqual(['The Quiet Harbour', 'The Quiet Harbour']);
  });

  it('refuses a double code, a too small capacity, and removing a shelf with books', () => {
    const { ctx, book } = testContext();
    addCopy(ctx, book.id);
    expect(() => saveShelf(ctx, { code: 'a1', floor: 0, capacity: 5 })).toThrow(/already/);
    expect(() => saveShelf(ctx, { code: 'A1', floor: 0, capacity: 1 }, 1)).toThrow(/2 books/);
    expect(() => deleteShelf(ctx, 1)).toThrow(/first/);
  });

  it('moves all books when they fit', () => {
    const { ctx, book } = testContext();
    addCopy(ctx, book.id);
    const small = saveShelf(ctx, { code: 'B1', floor: 1, capacity: 1 });
    const large = saveShelf(ctx, { code: 'B2', floor: 1, capacity: 10 });
    expect(() => emptyShelf(ctx, 1, small.id)).toThrow(/room for 1/);
    expect(emptyShelf(ctx, 1, large.id)).toBe(2);
    deleteShelf(ctx, 1);
    expect(listShelves(ctx).map((s) => s.code)).toEqual(['B1', 'B2']);
  });
});
