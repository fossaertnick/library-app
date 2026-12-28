import type { Express } from 'express';
import type { Context } from '../../context.js';
import { numberQuery, queryOf } from '../../lib/http.js';
import { listActivity } from './activity.service.js';

export function activityRoutes(app: Express, ctx: Context): void {
  app.get('/api/activity', (request, response) => {
    response.json(listActivity(ctx, queryOf(request).area, numberQuery(request, 'page') ?? 1));
  });
}
