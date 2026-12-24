import { describe, expect, it } from 'vitest';
import { testContext } from '../../testing/fixtures.js';
import { importBooks } from './import.service.js';

describe('importing books', () => {
  it('adds books with new authors and genres, and explains what it skipped', () => {
    const { ctx } = testContext();
    const csv = [
      'Title,Author,ISBN,Genre',
      'North Wind,mira holt;Jan Peters,9780306406157,Poetry',
      'Wrong,Mira Holt,123,',
      ',Mira Holt,,',
    ].join('\n');
    expect(importBooks(ctx, csv)).toEqual({
      added: 1,
      skipped: [
        { line: 3, reason: 'This is not a valid ISBN.' },
        { line: 4, reason: 'The title is required.' },
      ],
    });
    expect(ctx.store.authors.all().map((a) => a.name)).toEqual(['Mira Holt', 'Jan Peters']);
    expect(ctx.store.books.first((b) => b.title === 'North Wind')).toMatchObject({ authorIds: [1, 2], genreId: 2 });
  });

  it('refuses a file without the needed columns', () => {
    const { ctx } = testContext();
    expect(() => importBooks(ctx, 'name\nX')).toThrow(/title, author/);
    expect(() => importBooks(ctx, 'title,author')).toThrow(/empty/);
  });
});
