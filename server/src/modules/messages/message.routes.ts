import type { Express } from 'express';
import type { Context } from '../../context.js';
import { idOf, numberQuery, queryOf } from '../../lib/http.js';
import { listMessages, markRead, sendReminders, sendToMembers } from './message.service.js';

export function messageRoutes(app: Express, ctx: Context): void {
  app.get('/api/messages', (request, response) => {
    response.json(listMessages(ctx, { memberId: numberQuery(request, 'memberId'), kind: queryOf(request).kind }));
  });
  app.post('/api/messages', (request, response) => {
    response.status(201).json(sendToMembers(ctx, request.body));
  });
  app.post('/api/messages/reminders', (_request, response) => {
    response.json({ sent: sendReminders(ctx) });
  });
  app.post('/api/messages/:id/read', (request, response) => {
    response.json(markRead(ctx, idOf(request)));
  });
}
