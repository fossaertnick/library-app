import type { Express } from 'express';
import type { Context } from '../../context.js';
import { idOf } from '../../lib/http.js';
import { Input } from '../../lib/input.js';
import { finishStocktake, listStocktakes, scan, startStocktake, stocktakeResult } from './stocktake.service.js';

export function stocktakeRoutes(app: Express, ctx: Context): void {
  app.get('/api/stocktakes', (_request, response) => {
    response.json(listStocktakes(ctx));
  });
  app.get('/api/stocktakes/:id', (request, response) => {
    response.json(stocktakeResult(ctx, idOf(request)));
  });
  app.post('/api/stocktakes', (request, response) => {
    const shelfId = new Input(request.body).int('shelfId', 'The shelf', 1, Number.MAX_SAFE_INTEGER);
    response.status(201).json(startStocktake(ctx, shelfId));
  });
  app.post('/api/stocktakes/:id/scan', (request, response) => {
    scan(ctx, idOf(request), new Input(request.body).text('barcode', 'The barcode', 30));
    response.json(stocktakeResult(ctx, idOf(request)));
  });
  app.post('/api/stocktakes/:id/finish', (request, response) => {
    finishStocktake(ctx, idOf(request), new Input(request.body).flag('reportMissing'));
    response.json(stocktakeResult(ctx, idOf(request)));
  });
}
