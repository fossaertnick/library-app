import type { Express } from 'express';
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

export function copyRoutes(app: Express, ctx: Context): void {
  // The copy with a barcode, for the scanner at the desk
  app.get('/api/copies/scan', (request, response) => {
    const copy = copyByBarcode(ctx, queryOf(request).barcode ?? '');
    response.json({ ...copy, title: ctx.store.books.get(copy.bookId).title });
  });
  app.post('/api/books/:id/copies', (request, response) => {
    response.status(201).json(addCopies(ctx, idOf(request), request.body));
  });
  app.patch('/api/copies/:id/condition', (request, response) => {
    response.json(
      changeCondition(ctx, idOf(request), new Input(request.body).oneOf('condition', 'The condition', CONDITIONS)),
    );
  });
  app.patch('/api/copies/:id/shelf', (request, response) => {
    response.json(
      moveCopy(ctx, idOf(request), new Input(request.body).int('shelfId', 'The shelf', 1, Number.MAX_SAFE_INTEGER)),
    );
  });
  app.post('/api/copies/:id/withdraw', (request, response) => {
    response.json(withdrawCopy(ctx, idOf(request)));
  });
  app.post('/api/copies/:id/lost', (request, response) => {
    response.json(reportLost(ctx, idOf(request)));
  });
  app.post('/api/copies/:id/found', (request, response) => {
    response.json(reportFound(ctx, idOf(request)));
  });
}
