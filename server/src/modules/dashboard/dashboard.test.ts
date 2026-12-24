import { describe, expect, it } from 'vitest';
import { addCopy, testContext } from '../../testing/fixtures.js';
import { lend } from '../loans/loan.service.js';
import { dashboard } from './dashboard.service.js';

describe('the start page', () => {
  it('counts what happened today and what is late', () => {
    const { ctx, member, copy, book, goTo } = testContext();
    lend(ctx, member.id, copy.barcode);
    expect(dashboard(ctx)).toMatchObject({ lentToday: 1, openLoans: 1, late: 0, isClosed: false });
    goTo('2026-12-22');
    lend(ctx, member.id, addCopy(ctx, book.id).barcode);
    expect(dashboard(ctx)).toMatchObject({ lentToday: 1, openLoans: 2, dueToday: 1, expiringMembers: 1 });
    goTo('2026-12-27');
    expect(dashboard(ctx)).toMatchObject({ late: 1, isClosed: true });
  });
});
