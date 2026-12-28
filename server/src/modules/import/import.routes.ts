import type { Express } from 'express';
import type { Context } from '../../context.js';
import { Input } from '../../lib/input.js';
import { importBooks } from './import.service.js';

export function importRoutes(app: Express, ctx: Context): void {
  app.post('/api/import/books', (request, response) => {
    response.json(importBooks(ctx, new Input(request.body).text('csv', 'The file', 900_000)));
  });
}
