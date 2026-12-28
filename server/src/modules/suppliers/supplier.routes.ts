import type { Express } from 'express';
import type { Context } from '../../context.js';
import { idOf, noContent } from '../../lib/http.js';
import { deleteSupplier, listSuppliers, saveSupplier } from './supplier.service.js';

export function supplierRoutes(app: Express, ctx: Context): void {
  app.get('/api/suppliers', (_request, response) => {
    response.json(listSuppliers(ctx));
  });
  app.post('/api/suppliers', (request, response) => {
    response.status(201).json(saveSupplier(ctx, request.body));
  });
  app.put('/api/suppliers/:id', (request, response) => {
    response.json(saveSupplier(ctx, request.body, idOf(request)));
  });
  app.delete('/api/suppliers/:id', (request, response) => {
    deleteSupplier(ctx, idOf(request));
    noContent(response);
  });
}
