import type { Express } from 'express';
import type { Context } from '../../context.js';
import { idOf, queryOf } from '../../lib/http.js';
import { Input } from '../../lib/input.js';
import { CONDITIONS } from '../copies/copy.model.js';
import {
  borrowProblem,
  lend,
  listOpenLoans,
  loansOfMember,
  renewAll,
  renewLoan,
  returnCopy,
  toLoanItem,
} from './loan.service.js';

export function loanRoutes(app: Express, ctx: Context): void {
  app.get('/api/loans', (request, response) => {
    response.json(listOpenLoans(ctx, queryOf(request).late === 'true'));
  });
  app.get('/api/members/:id/loans', (request, response) => {
    response.json(loansOfMember(ctx, idOf(request)));
  });
  app.get('/api/members/:id/borrow-check', (request, response) => {
    response.json({
      problem: borrowProblem(ctx, ctx.store.members.get(idOf(request))),
    });
  });
  app.post('/api/loans', (request, response) => {
    const input = new Input(request.body);
    const memberId = input.int('memberId', 'The member', 1, Number.MAX_SAFE_INTEGER);
    const loan = lend(ctx, memberId, input.text('barcode', 'The barcode', 30));
    response.status(201).json(toLoanItem(ctx, loan));
  });
  // The desk only sends the barcode; the loan lists also send the condition of the book
  app.post('/api/loans/return', (request, response) => {
    const input = new Input(request.body);
    const result = returnCopy(ctx, input.text('barcode', 'The barcode', 30), {
      condition: input.has('condition') ? input.oneOf('condition', 'The condition', CONDITIONS) : undefined,
      damageAmount: input.has('damageAmount') ? input.amount('damageAmount', 'The amount', 500) : undefined,
    });
    response.json(result);
  });
  app.post('/api/members/:id/renew-loans', (request, response) => {
    response.json(renewAll(ctx, idOf(request)));
  });
  app.post('/api/loans/:id/renew', (request, response) => {
    response.json(toLoanItem(ctx, renewLoan(ctx, idOf(request))));
  });
}
