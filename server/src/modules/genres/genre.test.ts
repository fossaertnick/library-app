import { describe, expect, it } from 'vitest';
import { testContext } from '../../testing/fixtures.js';
import { deleteGenre, listGenres, saveGenre } from './genre.service.js';

describe('genres', () => {
  it('adds and renames a genre, each name once', () => {
    const { ctx } = testContext();
    const travel = saveGenre(ctx, { name: 'Travel', color: '#0ea5e9' });
    expect(() => saveGenre(ctx, { name: 'novel' })).toThrow(/already/);
    expect(() => saveGenre(ctx, { name: 'Art', color: 'blue' })).toThrow(/colour/);
    expect(saveGenre(ctx, { name: 'Journeys' }, travel.id)).toMatchObject({ id: travel.id, name: 'Journeys' });
  });

  it('keeps the books of a removed genre', () => {
    const { ctx, book } = testContext();
    deleteGenre(ctx, 1);
    expect(listGenres(ctx)).toHaveLength(0);
    expect(ctx.store.books.get(book.id).genreId).toBeNull();
  });
});
