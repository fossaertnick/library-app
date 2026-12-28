import type { Express } from 'express';
import type { Context } from '../../context.js';
import { idOf, noContent } from '../../lib/http.js';
import { deleteGenre, listGenres, saveGenre } from './genre.service.js';

export function genreRoutes(app: Express, ctx: Context): void {
  app.get('/api/genres', (_request, response) => {
    response.json(listGenres(ctx));
  });
  app.post('/api/genres', (request, response) => {
    response.status(201).json(saveGenre(ctx, request.body));
  });
  app.put('/api/genres/:id', (request, response) => {
    response.json(saveGenre(ctx, request.body, idOf(request)));
  });
  app.delete('/api/genres/:id', (request, response) => {
    deleteGenre(ctx, idOf(request));
    noContent(response);
  });
}
