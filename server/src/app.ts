import Fastify, { type FastifyInstance } from 'fastify';
import type { Context } from './context.js';
import { AppError } from './lib/errors.js';
import { activityRoutes } from './modules/activity/activity.routes.js';
import { announcementRoutes } from './modules/announcements/announcement.routes.js';
import { authorRoutes } from './modules/authors/author.routes.js';
import { bookRoutes } from './modules/books/book.routes.js';
import { calendarRoutes } from './modules/calendar/calendar.routes.js';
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

export function createApp(ctx: Context): FastifyInstance {
  const app = Fastify();

  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof AppError) {
      void reply.status(error.status).send({ message: error.message });
      return;
    }
    const status = (error as { statusCode?: number }).statusCode ?? 500;
    if (status >= 500) console.error(error);
    void reply.status(status).send({ message: status >= 500 ? 'Something went wrong.' : 'The request is not valid.' });
  });

  app.setNotFoundHandler((_request, reply) => {
    void reply.status(404).send({ message: 'This address does not exist.' });
  });

  for (const register of MODULES) register(app, ctx);
  return app;
}
