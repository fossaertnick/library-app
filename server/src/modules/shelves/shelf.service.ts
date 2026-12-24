import type { Context } from '../../context.js';
import { conflict } from '../../lib/errors.js';
import { Input } from '../../lib/input.js';
import type { Copy } from '../copies/copy.model.js';
import type { Shelf } from './shelf.model.js';

/** The copies that belong on a shelf, also when they are on loan at the moment. */
export const copiesOnShelf = (ctx: Context, shelfId: number): Copy[] =>
  ctx.store.copies.where((copy) => copy.shelfId === shelfId && copy.status !== 'withdrawn' && copy.status !== 'lost');

export function listShelves(ctx: Context): (Shelf & { copyCount: number })[] {
  return ctx.store.shelves
    .where(() => true)
    .map((shelf) => ({ ...shelf, copyCount: copiesOnShelf(ctx, shelf.id).length }))
    .sort((a, b) => a.floor - b.floor || a.code.localeCompare(b.code));
}

export function getShelf(ctx: Context, id: number) {
  const shelf = ctx.store.shelves.get(id);
  const copies = copiesOnShelf(ctx, id)
    .map((copy) => ({ ...copy, title: ctx.store.books.get(copy.bookId).title }))
    .sort((a, b) => a.title.localeCompare(b.title));
  return { ...shelf, copies };
}

export function saveShelf(ctx: Context, body: unknown, id?: number): Shelf {
  const input = new Input(body);
  const data = {
    code: input.text('code', 'The code', 10).toUpperCase(),
    floor: input.int('floor', 'The floor', -2, 10),
    description: input.optionalText('description', 'The description', 100),
    capacity: input.int('capacity', 'The capacity', 1, 1000),
  };
  if (ctx.store.shelves.first((s) => s.id !== id && s.code === data.code)) {
    throw conflict(`There is a shelf ${data.code} already.`);
  }
  if (id === undefined) return ctx.store.shelves.insert(data);
  const count = copiesOnShelf(ctx, id).length;
  if (data.capacity < count) throw conflict(`There are ${count} books on this shelf.`);
  return Object.assign(ctx.store.shelves.get(id), data);
}

export function deleteShelf(ctx: Context, id: number): void {
  const count = copiesOnShelf(ctx, id).length;
  if (count > 0) throw conflict(`Move the ${count} book(s) on this shelf first.`);
  ctx.store.shelves.remove(id);
}

/** Moves every copy of a shelf to another one, when they fit. */
export function emptyShelf(ctx: Context, id: number, targetId: number): number {
  const target = ctx.store.shelves.get(targetId);
  if (id === targetId) throw conflict('Choose another shelf.');
  const copies = copiesOnShelf(ctx, id);
  const free = target.capacity - copiesOnShelf(ctx, targetId).length;
  if (copies.length > free) throw conflict(`Shelf ${target.code} has room for ${free} more book(s).`);
  for (const copy of copies) copy.shelfId = targetId;
  return copies.length;
}
