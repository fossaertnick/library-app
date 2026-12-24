import { describe, expect, it } from 'vitest';
import { addBook, addCopy, testContext } from '../../testing/fixtures.js';
import { createBook, deleteBook, getBook, listBooks, similarBooks, updateBook } from './book.service.js';

const input = { title: 'Salt', authorIds: [1], genreId: 1, language: 'English', isbn: '0-306-40615-2' };

describe('the catalogue', () => {
  it('finds books on words from the title and the author together', () => {
    const { ctx } = testContext();
    addBook(ctx, 'Harbour Lights');
    expect(listBooks(ctx, { search: 'harbour' })).toHaveLength(2);
    expect(listBooks(ctx, { search: 'holt harbour' }).map((b) => b.title)).toEqual(['The Quiet Harbour']);
  });

  it('filters on available copies and leaves lost copies out of the count', () => {
    const { ctx, book } = testContext();
    addCopy(ctx, book.id, { status: 'lost' });
    addBook(ctx, 'No copies');
    expect(listBooks(ctx, { onlyAvailable: true }).map((b) => [b.title, b.copies])).toEqual([['The Quiet Harbour', 1]]);
  });

  it('sorts the newest year first', () => {
    const { ctx } = testContext();
    addBook(ctx, 'Old', { year: 1950 });
    addBook(ctx, 'New', { year: 2025 });
    expect(listBooks(ctx, { sort: 'year' }).map((b) => b.title)).toEqual(['New', 'The Quiet Harbour', 'Old']);
  });

  it('puts books by the same author before books of the same genre', () => {
    const { ctx, book } = testContext();
    addBook(ctx, 'Same genre', { genreId: 1 });
    addBook(ctx, 'Same author', { authorIds: [1] });
    addBook(ctx, 'Something else');
    expect(similarBooks(ctx, book.id).map((b) => b.title)).toEqual(['Same author', 'Same genre']);
  });
});

describe('changing books', () => {
  it('adds a book and refuses the same ISBN twice', () => {
    const { ctx } = testContext();
    const book = createBook(ctx, input);
    expect(book.isbn).toBe('9780306406157');
    expect(() => createBook(ctx, { ...input, title: 'Other', isbn: '9780306406157' })).toThrow(/"Salt" has this ISBN/);
    expect(updateBook(ctx, book.id, { ...input, title: 'Salt and Sand' }).title).toBe('Salt and Sand');
  });

  it('needs an author and a valid ISBN', () => {
    const { ctx } = testContext();
    expect(() => createBook(ctx, { ...input, authorIds: [] })).toThrow(/author/);
    expect(() => createBook(ctx, { ...input, authorIds: [99] })).toThrow(/author does not exist/);
    expect(() => createBook(ctx, { ...input, isbn: '123' })).toThrow(/valid ISBN/);
  });

  it('removes a book once its copies are withdrawn', () => {
    const { ctx, book, copy } = testContext();
    expect(() => deleteBook(ctx, book.id)).toThrow(/Withdraw/);
    copy.status = 'withdrawn';
    deleteBook(ctx, book.id);
    expect(() => getBook(ctx, book.id)).toThrow(/does not exist/);
  });
});
