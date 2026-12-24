import { today, type Context } from '../../context.js';
import { conflict } from '../../lib/errors.js';
import { Input } from '../../lib/input.js';
import type { Review } from './review.model.js';

/** The average of the published reviews with one decimal; null without reviews. */
export function averageRating(ctx: Context, bookId: number): number | null {
  const ratings = ctx.store.reviews.where((r) => r.bookId === bookId && r.status === 'published').map((r) => r.rating);
  if (ratings.length === 0) return null;
  return Math.round((ratings.reduce((sum, r) => sum + r, 0) / ratings.length) * 10) / 10;
}

/**
 * Adds a review by a member who borrowed the book. Only a rating is visible at once; a text is first
 * read by the staff. A second review of the same book replaces the first.
 */
export function addReview(ctx: Context, bookId: number, body: unknown): Review {
  ctx.store.books.get(bookId);
  const input = new Input(body);
  const member = ctx.store.members.get(input.int('memberId', 'The member', 1, Number.MAX_SAFE_INTEGER));
  const rating = input.int('rating', 'The rating', 1, 5);
  const text = input.optionalText('text', 'The review', 2000);
  const borrowed = ctx.store.loans.first(
    (l) => l.memberId === member.id && ctx.store.copies.get(l.copyId).bookId === bookId,
  );
  if (!borrowed) throw conflict(`${member.name} has not borrowed this book.`);

  const data = { rating, text, status: text ? 'pending' : 'published', createdOn: today(ctx) } as const;
  const existing = ctx.store.reviews.first((r) => r.bookId === bookId && r.memberId === member.id);
  return existing ? Object.assign(existing, data) : ctx.store.reviews.insert({ bookId, memberId: member.id, ...data });
}

const withNames = (ctx: Context, review: Review) => ({
  ...review,
  title: ctx.store.books.get(review.bookId).title,
  memberName: ctx.store.members.get(review.memberId).name,
});

export const reviewsOfBook = (ctx: Context, bookId: number) =>
  ctx.store.reviews
    .where((r) => r.bookId === bookId && r.status === 'published')
    .reverse()
    .map((r) => withNames(ctx, r));

/** The reviews the staff still has to read, the oldest first. */
export const pendingReviews = (ctx: Context) =>
  ctx.store.reviews.where((r) => r.status === 'pending').map((r) => withNames(ctx, r));

export function moderate(ctx: Context, id: number, status: 'published' | 'hidden'): Review {
  const review = ctx.store.reviews.get(id);
  review.status = status;
  return review;
}
