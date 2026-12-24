import type { Context } from '../../context.js';
import { toCsv } from '../../lib/csv.js';
import { listMembers, type MemberFilter } from './member.service.js';

/** The filtered member list as CSV, for a mailing. */
export function membersAsCsv(ctx: Context, filter: MemberFilter): string {
  const rows = listMembers(ctx, filter).map((m) => [m.cardNumber, m.name, m.email, m.phone, m.type, m.state, m.expiresOn]);
  return toCsv(['card', 'name', 'email', 'phone', 'type', 'state', 'expires'], rows);
}
