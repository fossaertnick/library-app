import { today, type Context } from '../../context.js';
import { conflict, invalid } from '../../lib/errors.js';
import { Input } from '../../lib/input.js';
import { record } from '../activity/activity.service.js';
import type { Book } from '../books/book.model.js';
import type { Author, AuthorSummary } from './author.model.js';

const booksOf = (ctx: Context, authorId: number): Book[] =>
  ctx.store.books.where((book) => book.authorIds.includes(authorId));

export function listAuthors(ctx: Context, search = ''): AuthorSummary[] {
  const needle = search.trim().toLowerCase();
  return ctx.store.authors
    .where((author) => author.name.toLowerCase().includes(needle))
    .map((author) => ({ ...author, bookCount: booksOf(ctx, author.id).length }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function getAuthor(ctx: Context, id: number): Author & { books: { id: number; title: string; year: number | null }[] } {
  const author = ctx.store.authors.get(id);
  const books = booksOf(ctx, id)
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0))
    .map(({ id: bookId, title, year }) => ({ id: bookId, title, year }));
  return { ...author, books };
}

function read(ctx: Context, body: unknown): Omit<Author, 'id'> {
  const input = new Input(body);
  return {
    name: input.text('name', 'The name', 100),
    born: input.optionalInt('born', 'The year of birth', 1000, Number(today(ctx).slice(0, 4))),
    country: input.optionalText('country', 'The country', 60),
    biography: input.optionalText('biography', 'The biography', 2000),
  };
}

export function createAuthor(ctx: Context, body: unknown): Author {
  const data = read(ctx, body);
  if (ctx.store.authors.first((a) => a.name.toLowerCase() === data.name.toLowerCase())) {
    throw conflict(`${data.name} is in the list already.`);
  }
  const author = ctx.store.authors.insert(data);
  record(ctx, 'catalogue', `Author ${author.name} added`);
  return author;
}

export function updateAuthor(ctx: Context, id: number, body: unknown): Author {
  return Object.assign(ctx.store.authors.get(id), read(ctx, body));
}

/** The same author entered twice: moves all books to the author that stays and removes the other. */
export function mergeAuthors(ctx: Context, keepId: number, removeId: number): Author {
  if (keepId === removeId) throw invalid('Choose two different authors.');
  const keep = ctx.store.authors.get(keepId);
  const remove = ctx.store.authors.get(removeId);
  for (const book of booksOf(ctx, removeId)) {
    book.authorIds = [...new Set(book.authorIds.map((id) => (id === removeId ? keepId : id)))];
  }
  keep.born ??= remove.born;
  keep.country ||= remove.country;
  keep.biography ||= remove.biography;
  ctx.store.authors.remove(removeId);
  record(ctx, 'catalogue', `Author ${remove.name} merged into ${keep.name}`);
  return keep;
}

export function deleteAuthor(ctx: Context, id: number): void {
  const author = ctx.store.authors.get(id);
  const count = booksOf(ctx, id).length;
  if (count > 0) throw conflict(`${author.name} still has ${count} book(s) in the catalogue.`);
  ctx.store.authors.remove(id);
}
