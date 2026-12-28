import type { Express } from 'express';
import type { Context } from '../../context.js';
import { idOf, noContent, queryOf } from '../../lib/http.js';
import { listAnnouncements, saveAnnouncement } from './announcement.service.js';

export function announcementRoutes(app: Express, ctx: Context): void {
  app.get('/api/announcements', (request, response) => {
    response.json(listAnnouncements(ctx, queryOf(request).all !== 'true'));
  });
  app.post('/api/announcements', (request, response) => {
    response.status(201).json(saveAnnouncement(ctx, request.body));
  });
  app.put('/api/announcements/:id', (request, response) => {
    response.json(saveAnnouncement(ctx, request.body, idOf(request)));
  });
  app.delete('/api/announcements/:id', (request, response) => {
    ctx.store.announcements.remove(idOf(request));
    noContent(response);
  });
}
