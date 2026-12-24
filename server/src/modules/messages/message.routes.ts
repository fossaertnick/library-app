import type { FastifyInstance } from 'fastify';
import type { Context } from '../../context.js';
import { idOf, numberQuery, queryOf } from '../../lib/http.js';
import { listMessages, markRead, sendReminders, sendToMembers } from './message.service.js';

export function messageRoutes(app: FastifyInstance, ctx: Context): void {
  app.get('/api/messages', async (request) =>
    listMessages(ctx, { memberId: numberQuery(request, 'memberId'), kind: queryOf(request).kind }),
  );
  app.post('/api/messages', async (request, reply) => reply.status(201).send(sendToMembers(ctx, request.body)));
  app.post('/api/messages/reminders', async () => ({ sent: sendReminders(ctx) }));
  app.post('/api/messages/:id/read', async (request) => markRead(ctx, idOf(request)));
}
