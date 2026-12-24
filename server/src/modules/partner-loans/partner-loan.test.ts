import { describe, expect, it } from 'vitest';
import { testContext } from '../../testing/fixtures.js';
import { advancePartnerLoan, listPartnerLoans, requestPartnerLoan } from './partner-loan.service.js';

const wish = { memberId: 1, title: 'Rare Birds', author: 'Tom Reed', partner: 'City Library' };

describe('loans from other libraries', () => {
  it('goes through its steps in order', () => {
    const { ctx, goTo } = testContext();
    const loan = requestPartnerLoan(ctx, wish);
    expect(() => advancePartnerLoan(ctx, loan.id, { status: 'with-member' })).toThrow(/cannot go/);
    expect(() => advancePartnerLoan(ctx, loan.id, { status: 'arrived' })).toThrow(/send it back is required/);
    advancePartnerLoan(ctx, loan.id, { status: 'arrived', returnBy: '2026-12-20' });
    advancePartnerLoan(ctx, loan.id, { status: 'with-member' });
    goTo('2026-12-21');
    expect(listPartnerLoans(ctx, true)).toMatchObject([{ isLate: true, next: ['sent-back'] }]);
    advancePartnerLoan(ctx, loan.id, { status: 'sent-back' });
    expect(listPartnerLoans(ctx, true)).toHaveLength(0);
    expect(listPartnerLoans(ctx, false)).toMatchObject([{ isLate: false }]);
  });

  it('is not needed for a book of the own catalogue', () => {
    const { ctx } = testContext();
    expect(() => requestPartnerLoan(ctx, { ...wish, title: 'the quiet harbour' })).toThrow(/own catalogue/);
  });
});
