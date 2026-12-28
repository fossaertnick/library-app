import type { Express } from 'express';
import type { Context } from '../../context.js';
import { idOf, numberQuery, queryOf } from '../../lib/http.js';
import { Input } from '../../lib/input.js';
import { addManualFine, listFines, payAll, payFine, waiveFine } from './fine.service.js';

export function fineRoutes(app: Express, ctx: Context): void {
  app.get('/api/fines', (request, response) => {
    response.json(
      listFines(ctx, { memberId: numberQuery(request, 'memberId'), open: queryOf(request).open !== 'false' }),
    );
  });
  app.post('/api/fines', (request, response) => {
    response.status(201).json(addManualFine(ctx, request.body));
  });
  app.post('/api/fines/:id/pay', (request, response) => {
    response.json(payFine(ctx, idOf(request)));
  });
  app.post('/api/fines/:id/waive', (request, response) => {
    response.json(waiveFine(ctx, idOf(request), new Input(request.body).text('reason', 'A reason', 200)));
  });
  app.post('/api/members/:id/pay-fines', (request, response) => {
    response.json(payAll(ctx, idOf(request)));
  });
}
