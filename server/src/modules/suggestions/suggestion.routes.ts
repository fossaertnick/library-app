import type { FastifyInstance } from 'fastify';
import type { Context } from '../../context.js';
import { idOf, queryOf } from '../../lib/http.js';
import { Input } from '../../lib/input.js';
import { approve, decline, listSuggestions, suggest, toggleVote } from './suggestion.service.js';

export function suggestionRoutes(app: FastifyInstance, ctx: Context): void {
  app.get('/api/suggestions', async (request) => listSuggestions(ctx, queryOf(request).status));
  app.post('/api/suggestions', async (request, reply) => reply.status(201).send(suggest(ctx, request.body)));
  app.post('/api/suggestions/:id/vote', async (request) =>
    toggleVote(ctx, idOf(request), new Input(request.body).int('memberId', 'The member', 1, Number.MAX_SAFE_INTEGER)),
  );
  app.post('/api/suggestions/:id/approve', async (request) => approve(ctx, idOf(request), request.body));
  app.post('/api/suggestions/:id/decline', async (request) => decline(ctx, idOf(request), request.body));
}
