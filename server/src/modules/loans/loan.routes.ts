import type { FastifyInstance } from 'fastify';
import type { Context } from '../../context.js';
import { idOf, queryOf } from '../../lib/http.js';
import { Input } from '../../lib/input.js';
import { borrowProblem, lend, listOpenLoans, loansOfMember, renewLoan, returnCopy, toLoanItem } from './loan.service.js';

export function loanRoutes(app: FastifyInstance, ctx: Context): void {
  app.get('/api/loans', async (request) => listOpenLoans(ctx, queryOf(request).late === 'true'));
  app.get('/api/members/:id/loans', async (request) => loansOfMember(ctx, idOf(request)));
  app.get('/api/members/:id/borrow-check', async (request) => ({
    problem: borrowProblem(ctx, ctx.store.members.get(idOf(request))),
  }));
  app.post('/api/loans', async (request, reply) => {
    const input = new Input(request.body);
    const memberId = input.int('memberId', 'The member', 1, Number.MAX_SAFE_INTEGER);
    const loan = lend(ctx, memberId, input.text('barcode', 'The barcode', 30));
    return reply.status(201).send(toLoanItem(ctx, loan));
  });
  app.post('/api/loans/return', async (request) => returnCopy(ctx, new Input(request.body).text('barcode', 'The barcode', 30)));
  app.post('/api/loans/:id/renew', async (request) => toLoanItem(ctx, renewLoan(ctx, idOf(request))));
}
