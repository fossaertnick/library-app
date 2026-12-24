import { today, type Context } from '../../context.js';
import { conflict, invalid } from '../../lib/errors.js';
import { Input } from '../../lib/input.js';
import { record } from '../activity/activity.service.js';
import { stateOf } from '../members/member.service.js';
import { sendMessage } from '../messages/message.service.js';
import type { PartnerLoan, PartnerLoanStatus } from './partner-loan.model.js';

// The steps a request can take from each status
const NEXT: Record<PartnerLoanStatus, PartnerLoanStatus[]> = {
  requested: ['arrived', 'refused'],
  arrived: ['with-member', 'sent-back'],
  'with-member': ['sent-back'],
  'sent-back': [],
  refused: [],
};

export function listPartnerLoans(ctx: Context, onlyOpen: boolean) {
  return ctx.store.partnerLoans
    .where((p) => !onlyOpen || NEXT[p.status].length > 0)
    .reverse()
    .map((p) => ({
      ...p,
      memberName: ctx.store.members.find(p.memberId)?.name ?? 'Former member',
      isLate: p.returnBy !== null && NEXT[p.status].length > 0 && p.returnBy < today(ctx),
      next: NEXT[p.status],
    }));
}

export function requestPartnerLoan(ctx: Context, body: unknown): PartnerLoan {
  const input = new Input(body);
  const member = ctx.store.members.get(input.int('memberId', 'The member', 1, Number.MAX_SAFE_INTEGER));
  if (stateOf(ctx, member) !== 'active') throw conflict('The membership is not active.');
  const title = input.text('title', 'The title');
  const own = ctx.store.books.first((b) => b.title.toLowerCase() === title.toLowerCase());
  if (own) throw conflict(`"${own.title}" is in our own catalogue.`);
  const loan = ctx.store.partnerLoans.insert({
    title,
    author: input.text('author', 'The author', 100),
    partner: input.text('partner', 'The other library', 80),
    memberId: member.id,
    status: 'requested',
    requestedOn: today(ctx),
    returnBy: null,
    note: input.optionalText('note', 'The note', 500),
  });
  record(ctx, 'lending', `"${title}" requested at ${loan.partner} for ${member.name}`);
  return loan;
}

/** Moves a request to its next step. A book that arrives needs the day the partner wants it back. */
export function advancePartnerLoan(ctx: Context, id: number, body: unknown): PartnerLoan {
  const loan = ctx.store.partnerLoans.get(id);
  const input = new Input(body);
  const status = input.text('status', 'The status') as PartnerLoanStatus;
  if (!NEXT[loan.status].includes(status)) throw conflict(`This request cannot go from ${loan.status} to ${status}.`);

  if (status === 'arrived') {
    const returnBy = input.day('returnBy', 'The day to send it back');
    if (returnBy <= today(ctx)) throw invalid('The day to send it back must be later than today.');
    loan.returnBy = returnBy;
    sendMessage(ctx, loan.memberId, 'hold', `"${loan.title}" has arrived`, `Collect it at the desk. We need it back before ${returnBy}.`);
  }
  if (status === 'refused') {
    sendMessage(ctx, loan.memberId, 'hold', `"${loan.title}" is not possible`, `${loan.partner} cannot lend it at the moment.`);
  }
  loan.status = status;
  return loan;
}
