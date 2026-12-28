import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app.js';
import { createContext } from './context.js';
import { runDailyTasks } from './jobs/daily.js';
import { seed } from './seed/seed.js';

function seededApp() {
  const ctx = createContext(() => new Date('2026-12-01T10:00:00Z'));
  seed(ctx);
  return { ctx, app: createApp(ctx) };
}

describe('the API', () => {
  it('answers every list with the seed data', async () => {
    const { app } = seededApp();
    const paths = [
      'activity',
      'announcements',
      'authors',
      'books',
      'books/languages',
      'clubs',
      'dashboard',
      'events',
      'fines',
      'genres',
      'holds',
      'lists',
      'loans',
      'members',
      'messages',
      'opening-hours',
      'orders',
      'partner-loans',
      'reports/genres',
      'reports/loans',
      'reports/popular',
      'reports/unused',
      'reviews/pending',
      'settings',
      'shelves',
      'stocktakes',
      'suggestions',
      'suppliers',
    ];
    for (const path of paths) {
      const response = await request(app).get(`/api/${path}`);
      expect([path, response.status]).toEqual([path, 200]);
    }
  });

  it('gives a readable message for a mistake', async () => {
    const { app } = seededApp();
    expect((await request(app).get('/api/books/999')).body).toEqual({ message: 'This book does not exist.' });
    expect((await request(app).get('/api/books/abc')).status).toBe(400);
    expect((await request(app).get('/api/nothing')).status).toBe(404);
    const response = await request(app).post('/api/genres').send({});
    expect([response.status, response.body.message]).toEqual([400, 'The name is required.']);
  });

  it('lends and returns a book', async () => {
    const { app, ctx } = seededApp();
    const barcode = ctx.store.copies.first((c) => c.status === 'available')!.barcode;
    const member = ctx.store.members.first((m) => m.blockedReason === null && m.expiresOn > '2026-12-01')!;
    const lent = await request(app).post('/api/loans').send({ memberId: member.id, barcode });
    expect(lent.status).toBe(201);
    expect(lent.body.memberName).toBe(member.name);
    const back = await request(app).post('/api/loans/return').send({ barcode });
    expect(back.body.loan.returnedOn).toBe('2026-12-01');
  });

  it('downloads the loans per month as CSV', async () => {
    const { app } = seededApp();
    const response = await request(app).get('/api/reports/loans.csv');
    expect(response.headers['content-type']).toContain('text/csv');
    expect(response.text.startsWith('month,loans,returns')).toBe(true);
  });

  it('runs the daily tasks twice without doing the work twice', () => {
    const { ctx } = seededApp();
    runDailyTasks(ctx);
    expect(runDailyTasks(ctx)).toEqual({ expiredHolds: 0, reminders: 0 });
  });
});
