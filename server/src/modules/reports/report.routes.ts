import type { FastifyInstance } from 'fastify';
import { today, type Context } from '../../context.js';
import { addMonths } from '../../lib/dates.js';
import { download, numberQuery } from '../../lib/http.js';
import { genreReport, loansCsv, loansPerMonth, popularBooks, unusedCopies } from './report.service.js';

export function reportRoutes(app: FastifyInstance, ctx: Context): void {
  app.get('/api/reports/loans', async () => loansPerMonth(ctx));
  app.get('/api/reports/loans.csv', async (_request, reply) => download(reply, 'loans.csv', 'text/csv', loansCsv(ctx)));
  app.get('/api/reports/popular', async (request) => {
    const months = numberQuery(request, 'months') ?? 12;
    return popularBooks(ctx, addMonths(today(ctx), -months));
  });
  app.get('/api/reports/genres', async () => genreReport(ctx));
  app.get('/api/reports/unused', async () => unusedCopies(ctx));
}
