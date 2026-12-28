import type { Express } from 'express';
import type { Context } from '../../context.js';
import { idOf, queryOf } from '../../lib/http.js';
import { Input } from '../../lib/input.js';
import {
  cancelEvent,
  createEvent,
  getEvent,
  listEvents,
  register,
  toggleAttendance,
  unregister,
  updateEvent,
} from './event.service.js';

export function eventRoutes(app: Express, ctx: Context): void {
  app.get('/api/events', (request, response) => {
    response.json(listEvents(ctx, queryOf(request).past === 'true'));
  });
  app.get('/api/events/:id', (request, response) => {
    response.json(getEvent(ctx, idOf(request)));
  });
  app.post('/api/events', (request, response) => {
    response.status(201).json(createEvent(ctx, request.body));
  });
  app.put('/api/events/:id', (request, response) => {
    response.json(updateEvent(ctx, idOf(request), request.body));
  });
  app.post('/api/events/:id/cancel', (request, response) => {
    response.json(cancelEvent(ctx, idOf(request)));
  });
  app.post('/api/events/:id/registrations', (request, response) => {
    register(ctx, idOf(request), new Input(request.body).int('memberId', 'The member', 1, Number.MAX_SAFE_INTEGER));
    response.json(getEvent(ctx, idOf(request)));
  });
  app.delete('/api/events/:id/registrations/:memberId', (request, response) => {
    unregister(ctx, idOf(request), idOf(request, 'memberId'));
    response.json(getEvent(ctx, idOf(request)));
  });
  app.post('/api/events/:id/registrations/:memberId/attendance', (request, response) => {
    toggleAttendance(ctx, idOf(request), idOf(request, 'memberId'));
    response.json(getEvent(ctx, idOf(request)));
  });
}
