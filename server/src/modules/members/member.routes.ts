import type { FastifyInstance } from 'fastify';
import type { Context } from '../../context.js';
import { download, idOf, noContent, queryOf } from '../../lib/http.js';
import { Input } from '../../lib/input.js';
import { membersAsCsv } from './member.export.js';
import {
  blockMember,
  listMembers,
  registerMember,
  removeMember,
  renewMembership,
  toMemberItem,
  unblockMember,
  updateMember,
} from './member.service.js';

export function memberRoutes(app: FastifyInstance, ctx: Context): void {
  app.get('/api/members', async (request) => listMembers(ctx, queryOf(request)));
  app.get('/api/members/export', async (request, reply) =>
    download(reply, 'members.csv', 'text/csv', membersAsCsv(ctx, queryOf(request))),
  );
  app.get('/api/members/:id', async (request) => toMemberItem(ctx, ctx.store.members.get(idOf(request))));
  app.post('/api/members', async (request, reply) => reply.status(201).send(registerMember(ctx, request.body)));
  app.put('/api/members/:id', async (request) => updateMember(ctx, idOf(request), request.body));
  app.post('/api/members/:id/renew', async (request) => renewMembership(ctx, idOf(request)));
  app.post('/api/members/:id/block', async (request) =>
    blockMember(ctx, idOf(request), new Input(request.body).text('reason', 'A reason', 200)),
  );
  app.post('/api/members/:id/unblock', async (request) => unblockMember(ctx, idOf(request)));
  app.delete('/api/members/:id', async (request, reply) => {
    removeMember(ctx, idOf(request));
    return noContent(reply);
  });
}
