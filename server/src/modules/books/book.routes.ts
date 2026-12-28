import type { Express } from 'express';
import type { Context } from '../../context.js';
import { idOf, noContent, numberQuery, queryOf } from '../../lib/http.js';
import { BOOK_SORTS, type BookSort } from './book.model.js';
import { createBook, deleteBook, getBook, listBooks, listLanguages, similarBooks, updateBook } from './book.service.js';

export function bookRoutes(app: Express, ctx: Context): void {
  app.get('/api/books', (request, response) => {
    const query = queryOf(request);
    response.json(
      listBooks(ctx, {
        search: query.search,
        genreId: numberQuery(request, 'genreId'),
        authorId: numberQuery(request, 'authorId'),
        language: query.language,
        onlyAvailable: query.available === 'true',
        sort: BOOK_SORTS.includes(query.sort as BookSort) ? (query.sort as BookSort) : 'title',
      }),
    );
  });
  app.get('/api/books/languages', (_request, response) => {
    response.json(listLanguages(ctx));
  });
  app.get('/api/books/:id', (request, response) => {
    response.json(getBook(ctx, idOf(request)));
  });
  app.get('/api/books/:id/similar', (request, response) => {
    response.json(similarBooks(ctx, idOf(request)));
  });
  app.post('/api/books', (request, response) => {
    response.status(201).json(createBook(ctx, request.body));
  });
  app.put('/api/books/:id', (request, response) => {
    response.json(updateBook(ctx, idOf(request), request.body));
  });
  app.delete('/api/books/:id', (request, response) => {
    deleteBook(ctx, idOf(request));
    noContent(response);
  });
}
