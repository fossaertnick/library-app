import { today, type Context } from '../../context.js';
import { conflict } from '../../lib/errors.js';
import { Input } from '../../lib/input.js';
import { toListItem } from '../books/book.service.js';
import type { ReadingList } from './list.model.js';

export const MAX_BOOKS = 50;

const summary = (ctx: Context, list: ReadingList) => ({
  ...list,
  ownerName: list.ownerId === null ? null : ctx.store.members.get(list.ownerId).name,
  bookCount: list.bookIds.length,
});

/** The lists of one member, or else the public lists with those of the library first. */
export function listReadingLists(ctx: Context, ownerId?: number) {
  return ctx.store.lists
    .where((l) => (ownerId === undefined ? l.isPublic : l.ownerId === ownerId))
    .sort((a, b) => Number(a.ownerId !== null) - Number(b.ownerId !== null) || a.name.localeCompare(b.name))
    .map((l) => summary(ctx, l));
}

export function getReadingList(ctx: Context, id: number) {
  const list = ctx.store.lists.get(id);
  return { ...summary(ctx, list), books: list.bookIds.map((bookId) => toListItem(ctx, ctx.store.books.get(bookId))) };
}

export function createReadingList(ctx: Context, body: unknown): ReadingList {
  const input = new Input(body);
  const ownerId = input.optionalInt('ownerId', 'The member', 1, Number.MAX_SAFE_INTEGER);
  if (ownerId !== null) ctx.store.members.get(ownerId);
  return ctx.store.lists.insert({
    name: input.text('name', 'The name', 80),
    description: input.optionalText('description', 'The description', 500),
    ownerId,
    bookIds: [],
    isPublic: input.flag('isPublic', ownerId === null),
    createdOn: today(ctx),
  });
}

export function updateReadingList(ctx: Context, id: number, body: unknown): ReadingList {
  const input = new Input(body);
  const list = ctx.store.lists.get(id);
  return Object.assign(list, {
    name: input.text('name', 'The name', 80),
    description: input.optionalText('description', 'The description', 500),
    isPublic: input.flag('isPublic', list.isPublic),
  });
}

export function addToList(ctx: Context, id: number, bookId: number): ReadingList {
  const list = ctx.store.lists.get(id);
  const book = ctx.store.books.get(bookId);
  if (list.bookIds.includes(bookId)) throw conflict(`"${book.title}" is in this list already.`);
  if (list.bookIds.length >= MAX_BOOKS) throw conflict(`A list can have at most ${MAX_BOOKS} books.`);
  list.bookIds.push(bookId);
  return list;
}

export function removeFromList(ctx: Context, id: number, bookId: number): ReadingList {
  const list = ctx.store.lists.get(id);
  list.bookIds = list.bookIds.filter((b) => b !== bookId);
  return list;
}

/** Moves a book one place up or down; at the end of the list nothing changes. */
export function moveInList(ctx: Context, id: number, bookId: number, direction: 'up' | 'down'): ReadingList {
  const list = ctx.store.lists.get(id);
  const from = list.bookIds.indexOf(bookId);
  const to = from + (direction === 'up' ? -1 : 1);
  if (from === -1) throw conflict('This book is not in the list.');
  if (to < 0 || to >= list.bookIds.length) return list;
  [list.bookIds[from], list.bookIds[to]] = [list.bookIds[to], list.bookIds[from]];
  return list;
}
