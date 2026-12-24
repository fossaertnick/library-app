import type { FastifyInstance } from 'fastify';
import type { Context } from '../../context.js';
import { idOf, queryOf } from '../../lib/http.js';
import { addLine, cancelOrder, listOrders, receiveLine, removeLine, sendOrder, toOrderItem } from './order.service.js';

export function orderRoutes(app: FastifyInstance, ctx: Context): void {
  app.get('/api/orders', async (request) => listOrders(ctx, queryOf(request).status));
  app.get('/api/orders/:id', async (request) => toOrderItem(ctx, ctx.store.orders.get(idOf(request))));
  app.post('/api/orders/lines', async (request, reply) =>
    reply.status(201).send(toOrderItem(ctx, addLine(ctx, request.body))),
  );
  app.delete('/api/orders/:id/lines/:lineId', async (request) =>
    toOrderItem(ctx, removeLine(ctx, idOf(request), idOf(request, 'lineId'))),
  );
  app.post('/api/orders/:id/send', async (request) => toOrderItem(ctx, sendOrder(ctx, idOf(request))));
  app.post('/api/orders/:id/cancel', async (request) => toOrderItem(ctx, cancelOrder(ctx, idOf(request))));
  app.post('/api/orders/:id/lines/:lineId/receive', async (request) =>
    toOrderItem(ctx, receiveLine(ctx, idOf(request), idOf(request, 'lineId'), request.body)),
  );
}
