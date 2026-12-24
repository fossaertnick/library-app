import { describe, expect, it } from 'vitest';
import { addBook, testContext } from '../../testing/fixtures.js';
import { createAuthor, deleteAuthor, getAuthor, listAuthors, mergeAuthors } from './author.service.js';

describe('authors', () => {
  it('lists authors by name with their number of books', () => {
    const { ctx } = testContext();
    createAuthor(ctx, { name: 'Abel Stone' });
    expect(listAuthors(ctx).map((a) => [a.name, a.bookCount])).toEqual([['Abel Stone', 0], ['Mira Holt', 1]]);
    expect(listAuthors(ctx, 'holt')).toHaveLength(1);
    expect(() => createAuthor(ctx, { name: 'mira holt' })).toThrow(/already/);
  });

  it('merges a double author and keeps every book once', () => {
    const { ctx } = testContext();
    const double = createAuthor(ctx, { name: 'M. Holt', country: 'Sweden', biography: 'Writes at night.' });
    addBook(ctx, 'North Wind', { authorIds: [1, double.id] });
    const kept = mergeAuthors(ctx, 1, double.id);
    expect(kept).toMatchObject({ country: 'Norway', biography: 'Writes at night.' });
    expect(getAuthor(ctx, 1).books.map((b) => b.title)).toContain('North Wind');
    expect(ctx.store.books.first((b) => b.title === 'North Wind')?.authorIds).toEqual([1]);
    expect(() => mergeAuthors(ctx, 1, 1)).toThrow(/different/);
  });

  it('keeps an author who still has books', () => {
    const { ctx } = testContext();
    expect(() => deleteAuthor(ctx, 1)).toThrow(/still has 1 book/);
  });
});
