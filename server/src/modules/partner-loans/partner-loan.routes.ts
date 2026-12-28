import type { Express } from 'express';
import type { Context } from '../../context.js';
import { idOf, queryOf } from '../../lib/http.js';
import { advancePartnerLoan, listPartnerLoans, requestPartnerLoan } from './partner-loan.service.js';

export function partnerLoanRoutes(app: Express, ctx: Context): void {
  app.get('/api/partner-loans', (request, response) => {
    response.json(listPartnerLoans(ctx, queryOf(request).all !== 'true'));
  });
  app.post('/api/partner-loans', (request, response) => {
    response.status(201).json(requestPartnerLoan(ctx, request.body));
  });
  app.post('/api/partner-loans/:id/status', (request, response) => {
    response.json(advancePartnerLoan(ctx, idOf(request), request.body));
  });
}
