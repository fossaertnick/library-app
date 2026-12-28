import type { Express } from 'express';
import type { Context } from '../../context.js';
import { dashboard } from './dashboard.service.js';

export function dashboardRoutes(app: Express, ctx: Context): void {
  app.get('/api/dashboard', (_request, response) => {
    response.json(dashboard(ctx));
  });
}
