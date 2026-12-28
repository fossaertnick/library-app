import type { Express } from 'express';
import type { Context } from '../../context.js';
import { idOf } from '../../lib/http.js';
import { addReview, moderate, pendingReviews, reviewsOfBook } from './review.service.js';

export function reviewRoutes(app: Express, ctx: Context): void {
  app.get('/api/books/:id/reviews', (request, response) => {
    response.json(reviewsOfBook(ctx, idOf(request)));
  });
  app.post('/api/books/:id/reviews', (request, response) => {
    response.status(201).json(addReview(ctx, idOf(request), request.body));
  });
  app.get('/api/reviews/pending', (_request, response) => {
    response.json(pendingReviews(ctx));
  });
  app.post('/api/reviews/:id/publish', (request, response) => {
    response.json(moderate(ctx, idOf(request), 'published'));
  });
  app.post('/api/reviews/:id/hide', (request, response) => {
    response.json(moderate(ctx, idOf(request), 'hidden'));
  });
}
