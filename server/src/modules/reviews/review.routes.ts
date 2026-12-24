import type { FastifyInstance } from 'fastify';
import type { Context } from '../../context.js';
import { idOf } from '../../lib/http.js';
import { addReview, moderate, pendingReviews, reviewsOfBook } from './review.service.js';

export function reviewRoutes(app: FastifyInstance, ctx: Context): void {
  app.get('/api/books/:id/reviews', async (request) => reviewsOfBook(ctx, idOf(request)));
  app.post('/api/books/:id/reviews', async (request, reply) =>
    reply.status(201).send(addReview(ctx, idOf(request), request.body)),
  );
  app.get('/api/reviews/pending', async () => pendingReviews(ctx));
  app.post('/api/reviews/:id/publish', async (request) => moderate(ctx, idOf(request), 'published'));
  app.post('/api/reviews/:id/hide', async (request) => moderate(ctx, idOf(request), 'hidden'));
}
