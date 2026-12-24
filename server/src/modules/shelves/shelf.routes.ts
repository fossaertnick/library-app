import type { FastifyInstance } from 'fastify';
import type { Context } from '../../context.js';
import { idOf, noContent } from '../../lib/http.js';
import { Input } from '../../lib/input.js';
import { deleteShelf, emptyShelf, getShelf, listShelves, saveShelf } from './shelf.service.js';

export function shelfRoutes(app: FastifyInstance, ctx: Context): void {
  app.get('/api/shelves', async () => listShelves(ctx));
  app.get('/api/shelves/:id', async (request) => getShelf(ctx, idOf(request)));
  app.post('/api/shelves', async (request, reply) => reply.status(201).send(saveShelf(ctx, request.body)));
  app.put('/api/shelves/:id', async (request) => saveShelf(ctx, request.body, idOf(request)));
  app.post('/api/shelves/:id/empty', async (request) => {
    const targetId = new Input(request.body).int('targetId', 'The other shelf', 1, Number.MAX_SAFE_INTEGER);
    return { moved: emptyShelf(ctx, idOf(request), targetId) };
  });
  app.delete('/api/shelves/:id', async (request, reply) => {
    deleteShelf(ctx, idOf(request));
    return noContent(reply);
  });
}
