import type { Express } from 'express';
import type { Context } from '../../context.js';
import { idOf, queryOf } from '../../lib/http.js';
import { addLine, cancelOrder, listOrders, receiveLine, removeLine, sendOrder, toOrderItem } from './order.service.js';

export function orderRoutes(app: Express, ctx: Context): void {
  app.get('/api/orders', (request, response) => {
    response.json(listOrders(ctx, queryOf(request).status));
  });
  app.get('/api/orders/:id', (request, response) => {
    response.json(toOrderItem(ctx, ctx.store.orders.get(idOf(request))));
  });
  app.post('/api/orders/lines', (request, response) => {
    response.status(201).json(toOrderItem(ctx, addLine(ctx, request.body)));
  });
  app.delete('/api/orders/:id/lines/:lineId', (request, response) => {
    response.json(toOrderItem(ctx, removeLine(ctx, idOf(request), idOf(request, 'lineId'))));
  });
  app.post('/api/orders/:id/send', (request, response) => {
    response.json(toOrderItem(ctx, sendOrder(ctx, idOf(request))));
  });
  app.post('/api/orders/:id/cancel', (request, response) => {
    response.json(toOrderItem(ctx, cancelOrder(ctx, idOf(request))));
  });
  app.post('/api/orders/:id/lines/:lineId/receive', (request, response) => {
    response.json(toOrderItem(ctx, receiveLine(ctx, idOf(request), idOf(request, 'lineId'), request.body)));
  });
}
