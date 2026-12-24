import type { FastifyInstance } from 'fastify';
import type { Context } from '../../context.js';
import { dashboard } from './dashboard.service.js';

export function dashboardRoutes(app: FastifyInstance, ctx: Context): void {
  app.get('/api/dashboard', async () => dashboard(ctx));
}
