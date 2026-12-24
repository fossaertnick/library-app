import { createContext, type Context } from '../context.js';
import type { Book } from '../modules/books/book.model.js';
import type { Copy } from '../modules/copies/copy.model.js';
import type { Member } from '../modules/members/member.model.js';

/** Tuesday 1 December 2026, 10:00. */
export const START = '2026-12-01T10:00:00Z';

export interface TestContext {
  ctx: Context;
  book: Book;
  copy: Copy;
  member: Member;
  /** Moves the clock to another day, at 10:00. */
  goTo: (day: string) => void;
}

/** A small library: one book with one copy, and one adult member. */
export function testContext(): TestContext {
  let now = new Date(START);
  const ctx = createContext(() => now);
  const author = ctx.store.authors.insert({ name: 'Mira Holt', country: 'Norway', born: 1970, biography: '' });
  const genre = ctx.store.genres.insert({ name: 'Novel', color: '#7c3aed' });
  ctx.store.shelves.insert({ code: 'A1', floor: 0, description: 'Novels', capacity: 20 });
  const book = addBook(ctx, 'The Quiet Harbour', { authorIds: [author.id], genreId: genre.id });
  const copy = addCopy(ctx, book.id);
  const member = addMember(ctx, 'Ann Baker');
  return { ctx, book, copy, member, goTo: (day) => (now = new Date(`${day}T10:00:00Z`)) };
}

export function addBook(ctx: Context, title: string, data: Partial<Book> = {}): Book {
  return ctx.store.books.insert({
    title,
    subtitle: '',
    authorIds: [],
    genreId: null,
    isbn: null,
    year: 2020,
    language: 'English',
    pages: 250,
    summary: '',
    addedOn: '2026-11-01',
    ...data,
  });
}

export function addCopy(ctx: Context, bookId: number, data: Partial<Copy> = {}): Copy {
  const number = ctx.store.copies.all().length + 1;
  return ctx.store.copies.insert({
    bookId,
    barcode: `T${String(number).padStart(4, '0')}`,
    shelfId: 1,
    condition: 'good',
    status: 'available',
    acquiredOn: '2026-11-01',
    price: 18,
    ...data,
  });
}

export function addMember(ctx: Context, name: string, data: Partial<Member> = {}): Member {
  const number = ctx.store.members.all().length + 1;
  return ctx.store.members.insert({
    cardNumber: `C${String(number).padStart(4, '0')}`,
    name,
    email: `${name.toLowerCase().replaceAll(' ', '.')}@example.org`,
    phone: '',
    type: 'adult',
    joinedOn: '2026-01-15',
    expiresOn: '2027-01-15',
    blockedReason: null,
    notes: '',
    ...data,
  });
}
