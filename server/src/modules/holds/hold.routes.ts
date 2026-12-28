import type { Express } from 'express';
import type { Context } from '../../context.js';
import { idOf, numberQuery } from '../../lib/http.js';
import { Input } from '../../lib/input.js';
import { cancelHold, listHolds, moveToFront, placeHold, toHoldItem } from './hold.service.js';

export function holdRoutes(app: Express, ctx: Context): void {
  app.get('/api/holds', (request, response) => {
    response.json(
      listHolds(ctx, { memberId: numberQuery(request, 'memberId'), bookId: numberQuery(request, 'bookId') }),
    );
  });
  app.post('/api/holds', (request, response) => {
    const input = new Input(request.body);
    const memberId = input.int('memberId', 'The member', 1, Number.MAX_SAFE_INTEGER);
    const bookId = input.int('bookId', 'The book', 1, Number.MAX_SAFE_INTEGER);
    response.status(201).json(toHoldItem(ctx, placeHold(ctx, memberId, bookId)));
  });
  app.post('/api/holds/:id/front', (request, response) => {
    response.json(toHoldItem(ctx, moveToFront(ctx, idOf(request))));
  });
  app.post('/api/holds/:id/cancel', (request, response) => {
    response.json(toHoldItem(ctx, cancelHold(ctx, idOf(request))));
  });
}
