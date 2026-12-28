import type { Express } from 'express';
import type { Context } from '../../context.js';
import { idOf, noContent } from '../../lib/http.js';
import { Input } from '../../lib/input.js';
import { cancelMeeting, getClub, joinClub, leaveClub, listClubs, planMeeting, saveClub } from './club.service.js';

export function clubRoutes(app: Express, ctx: Context): void {
  app.get('/api/clubs', (_request, response) => {
    response.json(listClubs(ctx));
  });
  app.get('/api/clubs/:id', (request, response) => {
    response.json(getClub(ctx, idOf(request)));
  });
  app.post('/api/clubs', (request, response) => {
    response.status(201).json(saveClub(ctx, request.body));
  });
  app.put('/api/clubs/:id', (request, response) => {
    response.json(saveClub(ctx, request.body, idOf(request)));
  });
  app.delete('/api/clubs/:id', (request, response) => {
    ctx.store.clubs.remove(idOf(request));
    noContent(response);
  });
  app.post('/api/clubs/:id/members', (request, response) => {
    joinClub(ctx, idOf(request), new Input(request.body).int('memberId', 'The member', 1, Number.MAX_SAFE_INTEGER));
    response.json(getClub(ctx, idOf(request)));
  });
  app.delete('/api/clubs/:id/members/:memberId', (request, response) => {
    leaveClub(ctx, idOf(request), idOf(request, 'memberId'));
    response.json(getClub(ctx, idOf(request)));
  });
  app.post('/api/clubs/:id/meetings', (request, response) => {
    planMeeting(ctx, idOf(request), request.body);
    response.json(getClub(ctx, idOf(request)));
  });
  app.delete('/api/clubs/:id/meetings/:meetingId', (request, response) => {
    cancelMeeting(ctx, idOf(request), idOf(request, 'meetingId'));
    response.json(getClub(ctx, idOf(request)));
  });
}
