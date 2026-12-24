import type { FastifyInstance } from 'fastify';
import type { Context } from '../../context.js';
import { idOf, numberQuery } from '../../lib/http.js';
import { Input } from '../../lib/input.js';
import { cancelHold, listHolds, moveToFront, placeHold, toHoldItem } from './hold.service.js';

export function holdRoutes(app: FastifyInstance, ctx: Context): void {
  app.get('/api/holds', async (request) =>
    listHolds(ctx, { memberId: numberQuery(request, 'memberId'), bookId: numberQuery(request, 'bookId') }),
  );
  app.post('/api/holds', async (request, reply) => {
    const input = new Input(request.body);
    const memberId = input.int('memberId', 'The member', 1, Number.MAX_SAFE_INTEGER);
    const bookId = input.int('bookId', 'The book', 1, Number.MAX_SAFE_INTEGER);
    return reply.status(201).send(toHoldItem(ctx, placeHold(ctx, memberId, bookId)));
  });
  app.post('/api/holds/:id/front', async (request) => toHoldItem(ctx, moveToFront(ctx, idOf(request))));
  app.post('/api/holds/:id/cancel', async (request) => toHoldItem(ctx, cancelHold(ctx, idOf(request))));
}
