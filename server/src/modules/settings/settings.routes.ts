import type { Express } from 'express';
import type { Context } from '../../context.js';
import { resetSettings, saveSettings } from './settings.service.js';

export function settingsRoutes(app: Express, ctx: Context): void {
  app.get('/api/settings', (_request, response) => {
    response.json(ctx.store.settings);
  });
  app.put('/api/settings', (request, response) => {
    response.json(saveSettings(ctx, request.body));
  });
  app.post('/api/settings/reset', (_request, response) => {
    response.json(resetSettings(ctx));
  });
}
