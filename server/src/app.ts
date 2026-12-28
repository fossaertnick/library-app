import express, { type ErrorRequestHandler, type Express } from 'express';
import type { Context } from './context.js';
import { AppError } from './lib/errors.js';
import { activityRoutes } from './modules/activity/activity.routes.js';
import { announcementRoutes } from './modules/announcements/announcement.routes.js';
import { authorRoutes } from './modules/authors/author.routes.js';
import { bookRoutes } from './modules/books/book.routes.js';
import { calendarRoutes } from './modules/calendar/calendar.routes.js';
import { clubRoutes } from './modules/clubs/club.routes.js';
import { copyRoutes } from './modules/copies/copy.routes.js';
import { dashboardRoutes } from './modules/dashboard/dashboard.routes.js';
import { eventRoutes } from './modules/events/event.routes.js';
import { fineRoutes } from './modules/fines/fine.routes.js';
import { genreRoutes } from './modules/genres/genre.routes.js';
import { holdRoutes } from './modules/holds/hold.routes.js';
import { importRoutes } from './modules/import/import.routes.js';
import { partnerLoanRoutes } from './modules/partner-loans/partner-loan.routes.js';
import { listRoutes } from './modules/lists/list.routes.js';
import { loanRoutes } from './modules/loans/loan.routes.js';
import { memberRoutes } from './modules/members/member.routes.js';
import { messageRoutes } from './modules/messages/message.routes.js';
import { orderRoutes } from './modules/orders/order.routes.js';
import { reportRoutes } from './modules/reports/report.routes.js';
import { reviewRoutes } from './modules/reviews/review.routes.js';
import { settingsRoutes } from './modules/settings/settings.routes.js';
import { shelfRoutes } from './modules/shelves/shelf.routes.js';
import { stocktakeRoutes } from './modules/stocktakes/stocktake.routes.js';
import { suggestionRoutes } from './modules/suggestions/suggestion.routes.js';
import { supplierRoutes } from './modules/suppliers/supplier.routes.js';

// Every module registers its own routes
const MODULES = [
  activityRoutes,
  announcementRoutes,
  authorRoutes,
  bookRoutes,
  calendarRoutes,
  clubRoutes,
  copyRoutes,
  dashboardRoutes,
  eventRoutes,
  fineRoutes,
  genreRoutes,
  holdRoutes,
  importRoutes,
  listRoutes,
  loanRoutes,
  memberRoutes,
  messageRoutes,
  orderRoutes,
  partnerLoanRoutes,
  reportRoutes,
  reviewRoutes,
  settingsRoutes,
  shelfRoutes,
  stocktakeRoutes,
  suggestionRoutes,
  supplierRoutes,
];

const handleError: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof AppError) {
    response.status(error.status).json({ message: error.message });
    return;
  }
  const status = (error as { status?: number }).status ?? 500;
  if (status >= 500) console.error(error);
  response.status(status).json({ message: status >= 500 ? 'Something went wrong.' : 'The request is not valid.' });
};

export function createApp(ctx: Context): Express {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  for (const register of MODULES) register(app, ctx);

  app.use((_request, response) => {
    response.status(404).json({ message: 'This address does not exist.' });
  });
  app.use(handleError);
  return app;
}
