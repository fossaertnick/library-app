import type { FastifyInstance } from 'fastify';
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

export function eventRoutes(app: FastifyInstance, ctx: Context): void {
  app.get('/api/events', async (request) => listEvents(ctx, queryOf(request).past === 'true'));
  app.get('/api/events/:id', async (request) => getEvent(ctx, idOf(request)));
  app.post('/api/events', async (request, reply) => reply.status(201).send(createEvent(ctx, request.body)));
  app.put('/api/events/:id', async (request) => updateEvent(ctx, idOf(request), request.body));
  app.post('/api/events/:id/cancel', async (request) => cancelEvent(ctx, idOf(request)));
  app.post('/api/events/:id/registrations', async (request) => {
    register(ctx, idOf(request), new Input(request.body).int('memberId', 'The member', 1, Number.MAX_SAFE_INTEGER));
    return getEvent(ctx, idOf(request));
  });
  app.delete('/api/events/:id/registrations/:memberId', async (request) => {
    unregister(ctx, idOf(request), idOf(request, 'memberId'));
    return getEvent(ctx, idOf(request));
  });
  app.post('/api/events/:id/registrations/:memberId/attendance', async (request) => {
    toggleAttendance(ctx, idOf(request), idOf(request, 'memberId'));
    return getEvent(ctx, idOf(request));
  });
}
