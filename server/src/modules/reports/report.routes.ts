import type { Express } from 'express';
import { today, type Context } from '../../context.js';
import { addMonths } from '../../lib/dates.js';
import { download, numberQuery } from '../../lib/http.js';
import { genreReport, loansCsv, loansPerMonth, popularBooks, unusedCopies } from './report.service.js';

export function reportRoutes(app: Express, ctx: Context): void {
  app.get('/api/reports/loans', (_request, response) => {
    response.json(loansPerMonth(ctx));
  });
  app.get('/api/reports/loans.csv', (_request, response) => {
    download(response, 'loans.csv', 'text/csv', loansCsv(ctx));
  });
  app.get('/api/reports/popular', (request, response) => {
    const months = numberQuery(request, 'months') ?? 12;
    response.json(popularBooks(ctx, addMonths(today(ctx), -months)));
  });
  app.get('/api/reports/genres', (_request, response) => {
    response.json(genreReport(ctx));
  });
  app.get('/api/reports/unused', (_request, response) => {
    response.json(unusedCopies(ctx));
  });
}
