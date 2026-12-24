import type { FastifyInstance } from 'fastify';
import type { Context } from '../../context.js';
import { idOf, queryOf } from '../../lib/http.js';
import { Input } from '../../lib/input.js';
import { CONDITIONS } from './copy.model.js';
import {
  addCopies,
  changeCondition,
  copyByBarcode,
  moveCopy,
  reportFound,
  reportLost,
  withdrawCopy,
} from './copy.service.js';

export function copyRoutes(app: FastifyInstance, ctx: Context): void {
  // The copy with a barcode, for the scanner at the desk
  app.get('/api/copies/scan', async (request) => {
    const copy = copyByBarcode(ctx, queryOf(request).barcode ?? '');
    return { ...copy, title: ctx.store.books.get(copy.bookId).title };
  });
  app.post('/api/books/:id/copies', async (request, reply) =>
    reply.status(201).send(addCopies(ctx, idOf(request), request.body)),
  );
  app.patch('/api/copies/:id/condition', async (request) =>
    changeCondition(ctx, idOf(request), new Input(request.body).oneOf('condition', 'The condition', CONDITIONS)),
  );
  app.patch('/api/copies/:id/shelf', async (request) =>
    moveCopy(ctx, idOf(request), new Input(request.body).int('shelfId', 'The shelf', 1, Number.MAX_SAFE_INTEGER)),
  );
  app.post('/api/copies/:id/withdraw', async (request) => withdrawCopy(ctx, idOf(request)));
  app.post('/api/copies/:id/lost', async (request) => reportLost(ctx, idOf(request)));
  app.post('/api/copies/:id/found', async (request) => reportFound(ctx, idOf(request)));
}
