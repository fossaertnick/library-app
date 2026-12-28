import type { Express } from 'express';
import { today, type Context } from '../../context.js';
import { idOf, noContent } from '../../lib/http.js';
import { OPENING_HOURS } from './calendar.model.js';
import { addClosingDay, isClosed, removeClosingDay, upcomingClosingDays } from './calendar.service.js';

export function calendarRoutes(app: Express, ctx: Context): void {
  app.get('/api/opening-hours', (_request, response) => {
    response.json({
      week: OPENING_HOURS,
      closedToday: isClosed(ctx, today(ctx)),
      closingDays: upcomingClosingDays(ctx),
    });
  });
  app.post('/api/closing-days', (request, response) => {
    response.status(201).json(addClosingDay(ctx, request.body));
  });
  app.delete('/api/closing-days/:id', (request, response) => {
    removeClosingDay(ctx, idOf(request));
    noContent(response);
  });
}
