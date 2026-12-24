import type { FastifyInstance } from 'fastify';
import type { Context } from '../../context.js';
import { Input } from '../../lib/input.js';
import { importBooks } from './import.service.js';

export function importRoutes(app: FastifyInstance, ctx: Context): void {
  app.post('/api/import/books', async (request) => importBooks(ctx, new Input(request.body).text('csv', 'The file', 900_000)));
}
