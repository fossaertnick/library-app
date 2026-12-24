import type { FastifyInstance } from 'fastify';
import { today, type Context } from '../../context.js';
import { idOf, noContent } from '../../lib/http.js';
import { OPENING_HOURS } from './calendar.model.js';
import { addClosingDay, isClosed, removeClosingDay, upcomingClosingDays } from './calendar.service.js';

export function calendarRoutes(app: FastifyInstance, ctx: Context): void {
  app.get('/api/opening-hours', async () => ({
    week: OPENING_HOURS,
    closedToday: isClosed(ctx, today(ctx)),
    closingDays: upcomingClosingDays(ctx),
  }));
  app.post('/api/closing-days', async (request, reply) => reply.status(201).send(addClosingDay(ctx, request.body)));
  app.delete('/api/closing-days/:id', async (request, reply) => {
    removeClosingDay(ctx, idOf(request));
    return noContent(reply);
  });
}
