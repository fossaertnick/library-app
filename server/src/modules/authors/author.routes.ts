import type { FastifyInstance } from 'fastify';
import type { Context } from '../../context.js';
import { idOf, noContent, queryOf } from '../../lib/http.js';
import { Input } from '../../lib/input.js';
import { createAuthor, deleteAuthor, getAuthor, listAuthors, mergeAuthors, updateAuthor } from './author.service.js';

export function authorRoutes(app: FastifyInstance, ctx: Context): void {
  app.get('/api/authors', async (request) => listAuthors(ctx, queryOf(request).search));
  app.get('/api/authors/:id', async (request) => getAuthor(ctx, idOf(request)));
  app.post('/api/authors', async (request, reply) => reply.status(201).send(createAuthor(ctx, request.body)));
  app.put('/api/authors/:id', async (request) => updateAuthor(ctx, idOf(request), request.body));
  app.post('/api/authors/:id/merge', async (request) => {
    const otherId = new Input(request.body).int('otherId', 'The other author', 1, Number.MAX_SAFE_INTEGER);
    return mergeAuthors(ctx, idOf(request), otherId);
  });
  app.delete('/api/authors/:id', async (request, reply) => {
    deleteAuthor(ctx, idOf(request));
    return noContent(reply);
  });
}
