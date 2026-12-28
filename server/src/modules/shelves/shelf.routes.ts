import type { Express } from 'express';
import type { Context } from '../../context.js';
import { idOf, noContent } from '../../lib/http.js';
import { Input } from '../../lib/input.js';
import { deleteShelf, emptyShelf, getShelf, listShelves, saveShelf } from './shelf.service.js';

export function shelfRoutes(app: Express, ctx: Context): void {
  app.get('/api/shelves', (_request, response) => {
    response.json(listShelves(ctx));
  });
  app.get('/api/shelves/:id', (request, response) => {
    response.json(getShelf(ctx, idOf(request)));
  });
  app.post('/api/shelves', (request, response) => {
    response.status(201).json(saveShelf(ctx, request.body));
  });
  app.put('/api/shelves/:id', (request, response) => {
    response.json(saveShelf(ctx, request.body, idOf(request)));
  });
  app.post('/api/shelves/:id/empty', (request, response) => {
    const targetId = new Input(request.body).int('targetId', 'The other shelf', 1, Number.MAX_SAFE_INTEGER);
    response.json({ moved: emptyShelf(ctx, idOf(request), targetId) });
  });
  app.delete('/api/shelves/:id', (request, response) => {
    deleteShelf(ctx, idOf(request));
    noContent(response);
  });
}
