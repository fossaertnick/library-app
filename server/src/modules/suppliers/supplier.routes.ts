import type { FastifyInstance } from 'fastify';
import type { Context } from '../../context.js';
import { idOf, noContent } from '../../lib/http.js';
import { deleteSupplier, listSuppliers, saveSupplier } from './supplier.service.js';

export function supplierRoutes(app: FastifyInstance, ctx: Context): void {
  app.get('/api/suppliers', async () => listSuppliers(ctx));
  app.post('/api/suppliers', async (request, reply) => reply.status(201).send(saveSupplier(ctx, request.body)));
  app.put('/api/suppliers/:id', async (request) => saveSupplier(ctx, request.body, idOf(request)));
  app.delete('/api/suppliers/:id', async (request, reply) => {
    deleteSupplier(ctx, idOf(request));
    return noContent(reply);
  });
}
