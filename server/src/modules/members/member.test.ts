import { describe, expect, it } from 'vitest';
import { addMember, testContext } from '../../testing/fixtures.js';
import { addFine, payFine } from '../fines/fine.service.js';
import { lend, returnCopy } from '../loans/loan.service.js';
import { membersAsCsv } from './member.export.js';
import { blockMember, listMembers, registerMember, removeMember, renewMembership, updateMember } from './member.service.js';

describe('members', () => {
  it('registers a member for a year with the next card number', () => {
    const { ctx } = testContext();
    const member = registerMember(ctx, { name: 'Cleo', email: 'Cleo@Example.org', type: 'student' });
    expect(member).toMatchObject({ cardNumber: 'C0002', email: 'cleo@example.org', expiresOn: '2027-12-01' });
    expect(() => registerMember(ctx, { name: 'X', email: 'cleo@example.org' })).toThrow(/Another member/);
    expect(() => registerMember(ctx, { name: 'X', email: 'nope' })).toThrow(/valid e-mail/);
  });

  it('can be saved again with the same e-mail address', () => {
    const { ctx, member } = testContext();
    expect(updateMember(ctx, member.id, { name: 'Ann B.', email: member.email }).name).toBe('Ann B.');
  });

  it('filters on the state', () => {
    const { ctx, member } = testContext();
    addMember(ctx, 'Dirk', { expiresOn: '2026-06-01' });
    blockMember(ctx, member.id, 'Damaged books');
    expect(listMembers(ctx, { state: 'blocked' }).map((m) => m.name)).toEqual(['Ann Baker']);
    expect(listMembers(ctx, { state: 'expired' }).map((m) => m.name)).toEqual(['Dirk']);
    expect(membersAsCsv(ctx, { state: 'expired' })).toContain('C0002,Dirk');
  });

  it('renews from the old end date, or from today when it ended', () => {
    const { ctx, member } = testContext();
    const late = addMember(ctx, 'Dirk', { expiresOn: '2026-06-01' });
    expect(renewMembership(ctx, member.id).expiresOn).toBe('2028-01-15');
    expect(renewMembership(ctx, late.id).expiresOn).toBe('2027-12-01');
    expect(() => renewMembership(ctx, member.id)).toThrow(/two months/);
  });

  it('only leaves after returning and paying everything', () => {
    const { ctx, member, copy } = testContext();
    lend(ctx, member.id, copy.barcode);
    expect(() => removeMember(ctx, member.id)).toThrow(/1 book/);
    returnCopy(ctx, copy.barcode);
    const fine = addFine(ctx, { memberId: member.id, loanId: null, reason: 'other', amount: 2, note: '' });
    expect(() => removeMember(ctx, member.id)).toThrow(/€ 2.00/);
    payFine(ctx, fine.id);
    removeMember(ctx, member.id);
    expect(listMembers(ctx, {})).toHaveLength(0);
  });
});
