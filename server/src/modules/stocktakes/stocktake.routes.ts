import type { FastifyInstance } from 'fastify';
import type { Context } from '../../context.js';
import { idOf } from '../../lib/http.js';
import { Input } from '../../lib/input.js';
import { finishStocktake, listStocktakes, scan, startStocktake, stocktakeResult } from './stocktake.service.js';

export function stocktakeRoutes(app: FastifyInstance, ctx: Context): void {
  app.get('/api/stocktakes', async () => listStocktakes(ctx));
  app.get('/api/stocktakes/:id', async (request) => stocktakeResult(ctx, idOf(request)));
  app.post('/api/stocktakes', async (request, reply) => {
    const shelfId = new Input(request.body).int('shelfId', 'The shelf', 1, Number.MAX_SAFE_INTEGER);
    return reply.status(201).send(startStocktake(ctx, shelfId));
  });
  app.post('/api/stocktakes/:id/scan', async (request) => {
    scan(ctx, idOf(request), new Input(request.body).text('barcode', 'The barcode', 30));
    return stocktakeResult(ctx, idOf(request));
  });
  app.post('/api/stocktakes/:id/finish', async (request) => {
    finishStocktake(ctx, idOf(request), new Input(request.body).flag('reportMissing'));
    return stocktakeResult(ctx, idOf(request));
  });
}
