import type { FastifyInstance } from 'fastify';
import type { Context } from '../../context.js';
import { idOf, noContent } from '../../lib/http.js';
import { deleteGenre, listGenres, saveGenre } from './genre.service.js';

export function genreRoutes(app: FastifyInstance, ctx: Context): void {
  app.get('/api/genres', async () => listGenres(ctx));
  app.post('/api/genres', async (request, reply) => reply.status(201).send(saveGenre(ctx, request.body)));
  app.put('/api/genres/:id', async (request) => saveGenre(ctx, request.body, idOf(request)));
  app.delete('/api/genres/:id', async (request, reply) => {
    deleteGenre(ctx, idOf(request));
    return noContent(reply);
  });
}
