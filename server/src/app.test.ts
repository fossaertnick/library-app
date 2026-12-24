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
      'activity', 'announcements', 'authors', 'books', 'books/languages', 'dashboard', 'events', 'fines', 'genres',
      'holds', 'lists', 'loans', 'members', 'messages', 'opening-hours', 'orders', 'partner-loans', 'reports/genres',
      'reports/loans', 'reports/popular', 'reports/unused', 'reviews/pending', 'settings', 'shelves', 'stocktakes',
      'suggestions', 'suppliers',
    ];
    for (const path of paths) {
      const response = await app.inject(`/api/${path}`);
      expect([path, response.statusCode]).toEqual([path, 200]);
    }
  });

  it('gives a readable message for a mistake', async () => {
    const { app } = seededApp();
    expect((await app.inject('/api/books/999')).json()).toEqual({ message: 'This book does not exist.' });
    expect((await app.inject('/api/books/abc')).statusCode).toBe(400);
    expect((await app.inject('/api/nothing')).statusCode).toBe(404);
    const response = await app.inject({ method: 'POST', url: '/api/genres', payload: {} });
    expect([response.statusCode, response.json().message]).toEqual([400, 'The name is required.']);
  });

  it('lends and returns a book', async () => {
    const { app, ctx } = seededApp();
    const barcode = ctx.store.copies.first((c) => c.status === 'available')!.barcode;
    const member = ctx.store.members.first((m) => m.blockedReason === null && m.expiresOn > '2026-12-01')!;
    const lent = await app.inject({ method: 'POST', url: '/api/loans', payload: { memberId: member.id, barcode } });
    expect(lent.statusCode).toBe(201);
    expect(lent.json().memberName).toBe(member.name);
    const back = await app.inject({ method: 'POST', url: '/api/loans/return', payload: { barcode } });
    expect(back.json().loan.returnedOn).toBe('2026-12-01');
  });

  it('downloads the member list as CSV', async () => {
    const { app } = seededApp();
    const response = await app.inject('/api/members/export?type=student');
    expect(response.headers['content-type']).toContain('text/csv');
    expect(response.body.startsWith('card,name,email')).toBe(true);
  });

  it('runs the daily tasks twice without doing the work twice', () => {
    const { ctx } = seededApp();
    runDailyTasks(ctx);
    expect(runDailyTasks(ctx)).toEqual({ expiredHolds: 0, reminders: 0 });
  });
});
