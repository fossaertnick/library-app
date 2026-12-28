import type { Express } from 'express';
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

export function memberRoutes(app: Express, ctx: Context): void {
  app.get('/api/members', (request, response) => {
    response.json(listMembers(ctx, queryOf(request)));
  });
  app.get('/api/members/export', (request, response) => {
    download(response, 'members.csv', 'text/csv', membersAsCsv(ctx, queryOf(request)));
  });
  app.get('/api/members/:id', (request, response) => {
    response.json(toMemberItem(ctx, ctx.store.members.get(idOf(request))));
  });
  app.post('/api/members', (request, response) => {
    response.status(201).json(registerMember(ctx, request.body));
  });
  app.put('/api/members/:id', (request, response) => {
    response.json(updateMember(ctx, idOf(request), request.body));
  });
  app.post('/api/members/:id/renew', (request, response) => {
    response.json(renewMembership(ctx, idOf(request)));
  });
  app.post('/api/members/:id/block', (request, response) => {
    response.json(blockMember(ctx, idOf(request), new Input(request.body).text('reason', 'A reason', 200)));
  });
  app.post('/api/members/:id/unblock', (request, response) => {
    response.json(unblockMember(ctx, idOf(request)));
  });
  app.delete('/api/members/:id', (request, response) => {
    removeMember(ctx, idOf(request));
    noContent(response);
  });
}
