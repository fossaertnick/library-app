import type { FastifyInstance } from 'fastify';
import type { Context } from '../../context.js';
import { resetSettings, saveSettings } from './settings.service.js';

export function settingsRoutes(app: FastifyInstance, ctx: Context): void {
  app.get('/api/settings', async () => ctx.store.settings);
  app.put('/api/settings', async (request) => saveSettings(ctx, request.body));
  app.post('/api/settings/reset', async () => resetSettings(ctx));
}
