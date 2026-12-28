import type { Express } from 'express';
import type { Context } from '../../context.js';
import { idOf, noContent, queryOf } from '../../lib/http.js';
import { Input } from '../../lib/input.js';
import { createAuthor, deleteAuthor, getAuthor, listAuthors, mergeAuthors, updateAuthor } from './author.service.js';

export function authorRoutes(app: Express, ctx: Context): void {
  app.get('/api/authors', (request, response) => {
    response.json(listAuthors(ctx, queryOf(request).search));
  });
  app.get('/api/authors/:id', (request, response) => {
    response.json(getAuthor(ctx, idOf(request)));
  });
  app.post('/api/authors', (request, response) => {
    response.status(201).json(createAuthor(ctx, request.body));
  });
  app.put('/api/authors/:id', (request, response) => {
    response.json(updateAuthor(ctx, idOf(request), request.body));
  });
  app.post('/api/authors/:id/merge', (request, response) => {
    const otherId = new Input(request.body).int('otherId', 'The other author', 1, Number.MAX_SAFE_INTEGER);
    response.json(mergeAuthors(ctx, idOf(request), otherId));
  });
  app.delete('/api/authors/:id', (request, response) => {
    deleteAuthor(ctx, idOf(request));
    noContent(response);
  });
}
