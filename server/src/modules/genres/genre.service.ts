import type { Context } from '../../context.js';
import { conflict, invalid } from '../../lib/errors.js';
import { Input } from '../../lib/input.js';
import type { Genre } from './genre.model.js';

export function listGenres(ctx: Context): (Genre & { bookCount: number })[] {
  return ctx.store.genres
    .where(() => true)
    .map((genre) => ({ ...genre, bookCount: ctx.store.books.where((b) => b.genreId === genre.id).length }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function saveGenre(ctx: Context, body: unknown, id?: number): Genre {
  const input = new Input(body);
  const name = input.text('name', 'The name', 40);
  const color = input.optionalText('color', 'The colour', 7) || '#64748b';
  if (!/^#[0-9a-f]{6}$/i.test(color)) throw invalid('The colour must look like #1d4ed8.');
  if (ctx.store.genres.first((g) => g.id !== id && g.name.toLowerCase() === name.toLowerCase())) {
    throw conflict(`There is a genre ${name} already.`);
  }
  return id === undefined
    ? ctx.store.genres.insert({ name, color })
    : Object.assign(ctx.store.genres.get(id), { name, color });
}

/** Removes a genre; its books stay in the catalogue, without a genre. */
export function deleteGenre(ctx: Context, id: number): void {
  ctx.store.genres.remove(id);
  for (const book of ctx.store.books.where((b) => b.genreId === id)) book.genreId = null;
}
