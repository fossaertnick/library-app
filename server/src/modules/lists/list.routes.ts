import type { FastifyInstance } from 'fastify';
import type { Context } from '../../context.js';
import { idOf, noContent, numberQuery } from '../../lib/http.js';
import { Input } from '../../lib/input.js';
import {
  addToList,
  createReadingList,
  getReadingList,
  listReadingLists,
  moveInList,
  removeFromList,
  updateReadingList,
} from './list.service.js';

export function listRoutes(app: FastifyInstance, ctx: Context): void {
  app.get('/api/lists', async (request) => listReadingLists(ctx, numberQuery(request, 'ownerId')));
  app.get('/api/lists/:id', async (request) => getReadingList(ctx, idOf(request)));
  app.post('/api/lists', async (request, reply) => reply.status(201).send(createReadingList(ctx, request.body)));
  app.put('/api/lists/:id', async (request) => updateReadingList(ctx, idOf(request), request.body));
  app.delete('/api/lists/:id', async (request, reply) => {
    ctx.store.lists.remove(idOf(request));
    return noContent(reply);
  });
  app.post('/api/lists/:id/books', async (request) => {
    const bookId = new Input(request.body).int('bookId', 'The book', 1, Number.MAX_SAFE_INTEGER);
    addToList(ctx, idOf(request), bookId);
    return getReadingList(ctx, idOf(request));
  });
  app.delete('/api/lists/:id/books/:bookId', async (request) => {
    removeFromList(ctx, idOf(request), idOf(request, 'bookId'));
    return getReadingList(ctx, idOf(request));
  });
  app.post('/api/lists/:id/books/:bookId/move', async (request) => {
    const direction = new Input(request.body).oneOf('direction', 'The direction', ['up', 'down']);
    moveInList(ctx, idOf(request), idOf(request, 'bookId'), direction);
    return getReadingList(ctx, idOf(request));
  });
}
