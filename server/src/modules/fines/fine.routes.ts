import type { FastifyInstance } from 'fastify';
import type { Context } from '../../context.js';
import { idOf, numberQuery, queryOf } from '../../lib/http.js';
import { addManualFine, listFines, payAll, payFine, waiveFine } from './fine.service.js';

export function fineRoutes(app: FastifyInstance, ctx: Context): void {
  app.get('/api/fines', async (request) =>
    listFines(ctx, { memberId: numberQuery(request, 'memberId'), open: queryOf(request).open !== 'false' }),
  );
  app.post('/api/fines', async (request, reply) => reply.status(201).send(addManualFine(ctx, request.body)));
  app.post('/api/fines/:id/pay', async (request) => payFine(ctx, idOf(request)));
  app.post('/api/fines/:id/waive', async (request) => waiveFine(ctx, idOf(request)));
  app.post('/api/members/:id/pay-fines', async (request) => payAll(ctx, idOf(request)));
}
