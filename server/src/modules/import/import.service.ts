import { today, type Context } from '../../context.js';
import { AppError, invalid } from '../../lib/errors.js';
import { parseCsv } from '../../lib/csv.js';
import { record } from '../activity/activity.service.js';
import { readBook } from '../books/book.service.js';

export interface ImportResult {
  added: number;
  skipped: { line: number; reason: string }[];
}

const COLUMNS = ['title', 'author', 'isbn', 'year', 'language', 'genre'] as const;

/**
 * Adds books from a CSV file with a header. Authors and genres that do not exist yet are created.
 * A line that is not valid is skipped with its reason; the other lines are still imported.
 */
export function importBooks(ctx: Context, csv: string): ImportResult {
  const [header, ...rows] = parseCsv(csv);
  if (!header || rows.length === 0) throw invalid('The file is empty.');
  const names = header.map((h) => h.toLowerCase());
  const missing = (['title', 'author'] as const).filter((column) => !names.includes(column));
  if (missing.length > 0) throw invalid(`These columns are missing: ${missing.join(', ')}.`);

  const result: ImportResult = { added: 0, skipped: [] };
  rows.forEach((row, i) => {
    const line = Object.fromEntries(COLUMNS.map((column) => [column, row[names.indexOf(column)] ?? '']));
    const newAuthors = line.author.split(';').map((a) => a.trim()).filter(Boolean);
    try {
      if (!line.title) throw invalid('The title is required.');
      if (newAuthors.length === 0) throw invalid('The author is required.');
      const authorIds = newAuthors.map((name) => findOrAddAuthor(ctx, name));
      const data = readBook(ctx, {
        ...line,
        authorIds,
        genreId: line.genre ? findOrAddGenre(ctx, line.genre) : null,
        language: line.language || 'English',
      });
      ctx.store.books.insert({ ...data, addedOn: today(ctx) });
      result.added++;
    } catch (error) {
      if (!(error instanceof AppError)) throw error;
      result.skipped.push({ line: i + 2, reason: error.message });
    }
  });
  record(ctx, 'catalogue', `${result.added} book(s) imported, ${result.skipped.length} skipped`);
  return result;
}

function findOrAddAuthor(ctx: Context, name: string): number {
  const existing = ctx.store.authors.first((a) => a.name.toLowerCase() === name.toLowerCase());
  return (existing ?? ctx.store.authors.insert({ name, born: null, country: '', biography: '' })).id;
}

function findOrAddGenre(ctx: Context, name: string): number {
  const existing = ctx.store.genres.first((g) => g.name.toLowerCase() === name.toLowerCase());
  return (existing ?? ctx.store.genres.insert({ name, color: '#64748b' })).id;
}
