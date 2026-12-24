import { describe, expect, it } from 'vitest';
import { addMember, testContext } from '../../testing/fixtures.js';
import { lend, returnCopy } from '../loans/loan.service.js';
import { addReview, averageRating, moderate, pendingReviews, reviewsOfBook } from './review.service.js';

describe('reviews', () => {
  it('is for members who borrowed the book', () => {
    const { ctx, book, member } = testContext();
    expect(() => addReview(ctx, book.id, { memberId: member.id, rating: 4 })).toThrow(/not borrowed/);
  });

  it('counts a rating at once and a text after it is published', () => {
    const { ctx, book, copy, member } = testContext();
    const bob = addMember(ctx, 'Bob');
    lend(ctx, member.id, copy.barcode);
    returnCopy(ctx, copy.barcode);
    lend(ctx, bob.id, copy.barcode);
    addReview(ctx, book.id, { memberId: member.id, rating: 5 });
    const review = addReview(ctx, book.id, { memberId: bob.id, rating: 2, text: 'Too slow.' });
    expect(averageRating(ctx, book.id)).toBe(5);
    expect(pendingReviews(ctx)).toMatchObject([{ memberName: 'Bob', title: 'The Quiet Harbour' }]);
    moderate(ctx, review.id, 'published');
    expect(averageRating(ctx, book.id)).toBe(3.5);
    expect(reviewsOfBook(ctx, book.id)).toHaveLength(2);
  });

  it('replaces an earlier review of the same member', () => {
    const { ctx, book, copy, member } = testContext();
    lend(ctx, member.id, copy.barcode);
    addReview(ctx, book.id, { memberId: member.id, rating: 5 });
    addReview(ctx, book.id, { memberId: member.id, rating: 1 });
    expect(averageRating(ctx, book.id)).toBe(1);
  });
});
