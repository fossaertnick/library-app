import type { FastifyInstance } from 'fastify';
import type { Context } from '../../context.js';
import { idOf, noContent, numberQuery, queryOf } from '../../lib/http.js';
import { BOOK_SORTS, type BookSort } from './book.model.js';
import {
  createBook,
  deleteBook,
  getBook,
  listBooks,
  listLanguages,
  similarBooks,
  updateBook,
} from './book.service.js';

export function bookRoutes(app: FastifyInstance, ctx: Context): void {
  app.get('/api/books', async (request) => {
    const query = queryOf(request);
    return listBooks(ctx, {
      search: query.search,
      genreId: numberQuery(request, 'genreId'),
      authorId: numberQuery(request, 'authorId'),
      language: query.language,
      onlyAvailable: query.available === 'true',
      sort: BOOK_SORTS.includes(query.sort as BookSort) ? (query.sort as BookSort) : 'title',
    });
  });
  app.get('/api/books/languages', async () => listLanguages(ctx));
  app.get('/api/books/:id', async (request) => getBook(ctx, idOf(request)));
  app.get('/api/books/:id/similar', async (request) => similarBooks(ctx, idOf(request)));
  app.post('/api/books', async (request, reply) => reply.status(201).send(createBook(ctx, request.body)));
  app.put('/api/books/:id', async (request) => updateBook(ctx, idOf(request), request.body));
  app.delete('/api/books/:id', async (request, reply) => {
    deleteBook(ctx, idOf(request));
    return noContent(reply);
  });
}
