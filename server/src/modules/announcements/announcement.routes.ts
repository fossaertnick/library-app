import type { FastifyInstance } from 'fastify';
import type { Context } from '../../context.js';
import { idOf, noContent, queryOf } from '../../lib/http.js';
import { listAnnouncements, saveAnnouncement } from './announcement.service.js';

export function announcementRoutes(app: FastifyInstance, ctx: Context): void {
  app.get('/api/announcements', async (request) => listAnnouncements(ctx, queryOf(request).all !== 'true'));
  app.post('/api/announcements', async (request, reply) => reply.status(201).send(saveAnnouncement(ctx, request.body)));
  app.put('/api/announcements/:id', async (request) => saveAnnouncement(ctx, request.body, idOf(request)));
  app.delete('/api/announcements/:id', async (request, reply) => {
    ctx.store.announcements.remove(idOf(request));
    return noContent(reply);
  });
}
