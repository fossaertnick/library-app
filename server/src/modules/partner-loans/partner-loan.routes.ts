import type { FastifyInstance } from 'fastify';
import type { Context } from '../../context.js';
import { idOf, queryOf } from '../../lib/http.js';
import { advancePartnerLoan, listPartnerLoans, requestPartnerLoan } from './partner-loan.service.js';

export function partnerLoanRoutes(app: FastifyInstance, ctx: Context): void {
  app.get('/api/partner-loans', async (request) => listPartnerLoans(ctx, queryOf(request).all !== 'true'));
  app.post('/api/partner-loans', async (request, reply) => reply.status(201).send(requestPartnerLoan(ctx, request.body)));
  app.post('/api/partner-loans/:id/status', async (request) => advancePartnerLoan(ctx, idOf(request), request.body));
}
