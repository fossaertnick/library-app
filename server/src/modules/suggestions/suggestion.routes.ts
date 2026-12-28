import type { Express } from 'express';
import type { Context } from '../../context.js';
import { idOf, queryOf } from '../../lib/http.js';
import { Input } from '../../lib/input.js';
import { approve, decline, listSuggestions, suggest, toggleVote } from './suggestion.service.js';

export function suggestionRoutes(app: Express, ctx: Context): void {
  app.get('/api/suggestions', (request, response) => {
    response.json(listSuggestions(ctx, queryOf(request).status));
  });
  app.post('/api/suggestions', (request, response) => {
    response.status(201).json(suggest(ctx, request.body));
  });
  app.post('/api/suggestions/:id/vote', (request, response) => {
    response.json(
      toggleVote(ctx, idOf(request), new Input(request.body).int('memberId', 'The member', 1, Number.MAX_SAFE_INTEGER)),
    );
  });
  app.post('/api/suggestions/:id/approve', (request, response) => {
    response.json(approve(ctx, idOf(request), request.body));
  });
  app.post('/api/suggestions/:id/decline', (request, response) => {
    response.json(decline(ctx, idOf(request), request.body));
  });
}
