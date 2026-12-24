import type { FastifyInstance } from 'fastify';
import type { Context } from '../../context.js';
import { numberQuery, queryOf } from '../../lib/http.js';
import { listActivity } from './activity.service.js';

export function activityRoutes(app: FastifyInstance, ctx: Context): void {
  app.get('/api/activity', async (request) => listActivity(ctx, queryOf(request).area, numberQuery(request, 'page') ?? 1));
}
