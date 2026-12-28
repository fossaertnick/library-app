import type { Express } from 'express';
import type { Context } from '../../context.js';
import { idOf, noContent, numberQuery } from '../../lib/http.js';
import { Input } from '../../lib/input.js';
import {
  addToList,
  createReadingList,
  getReadingList,
  listReadingLists,
  moveInList,
  removeFromList,
  updateReadingList,
} from './list.service.js';

export function listRoutes(app: Express, ctx: Context): void {
  app.get('/api/lists', (request, response) => {
    response.json(listReadingLists(ctx, numberQuery(request, 'ownerId')));
  });
  app.get('/api/lists/:id', (request, response) => {
    response.json(getReadingList(ctx, idOf(request)));
  });
  app.post('/api/lists', (request, response) => {
    response.status(201).json(createReadingList(ctx, request.body));
  });
  app.put('/api/lists/:id', (request, response) => {
    response.json(updateReadingList(ctx, idOf(request), request.body));
  });
  app.delete('/api/lists/:id', (request, response) => {
    ctx.store.lists.remove(idOf(request));
    noContent(response);
  });
  app.post('/api/lists/:id/books', (request, response) => {
    const bookId = new Input(request.body).int('bookId', 'The book', 1, Number.MAX_SAFE_INTEGER);
    addToList(ctx, idOf(request), bookId);
    response.json(getReadingList(ctx, idOf(request)));
  });
  app.delete('/api/lists/:id/books/:bookId', (request, response) => {
    removeFromList(ctx, idOf(request), idOf(request, 'bookId'));
    response.json(getReadingList(ctx, idOf(request)));
  });
  app.post('/api/lists/:id/books/:bookId/move', (request, response) => {
    const direction = new Input(request.body).oneOf('direction', 'The direction', ['up', 'down']);
    moveInList(ctx, idOf(request), idOf(request, 'bookId'), direction);
    response.json(getReadingList(ctx, idOf(request)));
  });
}
