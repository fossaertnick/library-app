import { today, type Context } from '../../context.js';
import { conflict, invalid } from '../../lib/errors.js';
import { Input } from '../../lib/input.js';
import { record } from '../activity/activity.service.js';
import { averageRating } from '../reviews/review.service.js';
import type { Book, BookListItem, BookSort } from './book.model.js';
import { normalizeIsbn } from './isbn.js';

export interface BookFilter {
  search?: string;
  genreId?: number;
  authorId?: number;
  language?: string;
  onlyAvailable?: boolean;
  sort?: BookSort;
}

export const authorNames = (ctx: Context, book: Book): string[] =>
  book.authorIds.map((id) => ctx.store.authors.get(id).name);

const timesLent = (ctx: Context, bookId: number): number => {
  const copyIds = new Set(ctx.store.copies.where((c) => c.bookId === bookId).map((c) => c.id));
  return ctx.store.loans.where((loan) => copyIds.has(loan.copyId)).length;
};

export function toListItem(ctx: Context, book: Book): BookListItem {
  const copies = ctx.store.copies.where((c) => c.bookId === book.id && c.status !== 'withdrawn' && c.status !== 'lost');
  return {
    id: book.id,
    title: book.title,
    subtitle: book.subtitle,
    authors: authorNames(ctx, book),
    genre: (book.genreId && ctx.store.genres.find(book.genreId)) || null,
    year: book.year,
    language: book.language,
    copies: copies.length,
    available: copies.filter((c) => c.status === 'available').length,
    rating: averageRating(ctx, book.id),
    timesLent: timesLent(ctx, book.id),
  };
}

const SORTS: Record<BookSort, (a: BookListItem, b: BookListItem) => number> = {
  title: (a, b) => a.title.localeCompare(b.title),
  year: (a, b) => (b.year ?? 0) - (a.year ?? 0),
  added: (a, b) => b.id - a.id,
  popular: (a, b) => b.timesLent - a.timesLent || a.title.localeCompare(b.title),
};

/** The catalogue. The search looks at the title, the subtitle, the authors and the ISBN. */
export function listBooks(ctx: Context, filter: BookFilter): BookListItem[] {
  const words = (filter.search ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (book: Book) => {
    const text = [book.title, book.subtitle, book.isbn ?? '', ...authorNames(ctx, book)].join(' ').toLowerCase();
    return words.every((word) => text.includes(word));
  };
  return ctx.store.books
    .where((book) => filter.genreId === undefined || book.genreId === filter.genreId)
    .filter((book) => filter.authorId === undefined || book.authorIds.includes(filter.authorId))
    .filter((book) => !filter.language || book.language === filter.language)
    .filter(matches)
    .map((book) => toListItem(ctx, book))
    .filter((item) => !filter.onlyAvailable || item.available > 0)
    .sort(SORTS[filter.sort ?? 'title']);
}

export const listLanguages = (ctx: Context): string[] =>
  [...new Set(ctx.store.books.all().map((book) => book.language))].sort();

/** One book with its authors, copies and the number of people waiting for it. */
export function getBook(ctx: Context, id: number) {
  const book = ctx.store.books.get(id);
  const copies = ctx.store.copies
    .where((copy) => copy.bookId === id)
    .map((copy) => {
      const loan = ctx.store.loans.first((l) => l.copyId === copy.id && l.returnedOn === null);
      const shelf = copy.shelfId === null ? null : (ctx.store.shelves.find(copy.shelfId)?.code ?? null);
      return { ...copy, shelf, dueOn: loan?.dueOn ?? null };
    });
  return {
    ...toListItem(ctx, book),
    isbn: book.isbn,
    pages: book.pages,
    summary: book.summary,
    addedOn: book.addedOn,
    authorIds: book.authorIds,
    genreId: book.genreId,
    copyList: copies,
    waiting: ctx.store.holds.where((h) => h.bookId === id && (h.status === 'waiting' || h.status === 'ready')).length,
  };
}

/** Other books by the same authors first, then books of the same genre, the most popular ones on top. */
export function similarBooks(ctx: Context, id: number, limit = 4): BookListItem[] {
  const book = ctx.store.books.get(id);
  const score = (other: Book) =>
    (other.authorIds.some((a) => book.authorIds.includes(a)) ? 2 : 0) +
    (book.genreId !== null && other.genreId === book.genreId ? 1 : 0);
  return ctx.store.books
    .where((other) => other.id !== id && score(other) > 0)
    .map((other) => ({ score: score(other), item: toListItem(ctx, other) }))
    .sort((a, b) => b.score - a.score || SORTS.popular(a.item, b.item))
    .slice(0, limit)
    .map((entry) => entry.item);
}

export function readBook(ctx: Context, body: unknown, id?: number): Omit<Book, 'id' | 'addedOn'> {
  const input = new Input(body);
  const authorIds = input.ids('authorIds', 'The authors');
  if (authorIds.length === 0) throw invalid('Choose at least one author.');
  authorIds.forEach((authorId) => ctx.store.authors.get(authorId));
  const genreId = input.optionalInt('genreId', 'The genre', 1, Number.MAX_SAFE_INTEGER);
  if (genreId !== null) ctx.store.genres.get(genreId);

  const rawIsbn = input.optionalText('isbn', 'The ISBN', 20);
  const isbn = rawIsbn ? normalizeIsbn(rawIsbn) : null;
  if (rawIsbn && !isbn) throw invalid('This is not a valid ISBN.');
  const same = isbn && ctx.store.books.first((book) => book.id !== id && book.isbn === isbn);
  if (same) throw conflict(`"${same.title}" has this ISBN already.`);

  return {
    title: input.text('title', 'The title'),
    subtitle: input.optionalText('subtitle', 'The subtitle'),
    authorIds,
    genreId,
    isbn,
    year: input.optionalInt('year', 'The year', 1000, Number(today(ctx).slice(0, 4)) + 1),
    language: input.text('language', 'The language', 40),
    pages: input.optionalInt('pages', 'The number of pages', 1, 10_000),
    summary: input.optionalText('summary', 'The summary', 4000),
  };
}

export function createBook(ctx: Context, body: unknown): Book {
  const book = ctx.store.books.insert({ ...readBook(ctx, body), addedOn: today(ctx) });
  record(ctx, 'catalogue', `"${book.title}" added to the catalogue`);
  return book;
}

export function updateBook(ctx: Context, id: number, body: unknown): Book {
  const book = Object.assign(ctx.store.books.get(id), readBook(ctx, body, id));
  record(ctx, 'catalogue', `"${book.title}" changed`);
  return book;
}

/** Removes a book without copies in use; its holds, reviews and places in reading lists go as well. */
export function deleteBook(ctx: Context, id: number): void {
  const book = ctx.store.books.get(id);
  const inUse = ctx.store.copies.where((c) => c.bookId === id && c.status !== 'withdrawn').length;
  if (inUse > 0) throw conflict(`Withdraw the ${inUse} copy/copies of this book first.`);
  ctx.store.holds.removeWhere((h) => h.bookId === id);
  ctx.store.reviews.removeWhere((r) => r.bookId === id);
  for (const list of ctx.store.lists.all()) list.bookIds = list.bookIds.filter((bookId) => bookId !== id);
  ctx.store.books.remove(id);
  record(ctx, 'catalogue', `"${book.title}" removed from the catalogue`);
}
