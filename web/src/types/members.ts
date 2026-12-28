export type MemberType = 'adult' | 'student' | 'youth';
export type MemberState = 'active' | 'expired' | 'blocked';

export interface Member {
  id: number;
  cardNumber: string;
  name: string;
  email: string;
  phone: string;
  type: MemberType;
  joinedOn: string;
  expiresOn: string;
  blockedReason: string | null;
  notes: string;
  state: MemberState;
  loans: number;
  late: number;
  owes: number;
}

export type MemberInput = Pick<Member, 'name' | 'email' | 'phone' | 'type' | 'notes'>;

export interface MemberFilter {
  search?: string;
  state?: MemberState | '';
  type?: MemberType | '';
}

export const MEMBER_TYPE_LABELS: Record<MemberType, string> = { adult: 'Adult', student: 'Student', youth: 'Youth' };
export const MEMBER_STATE_LABELS: Record<MemberState, string> = { active: 'Active', expired: 'Expired', blocked: 'Blocked' };

export type FineReason = 'late' | 'lost' | 'damage' | 'other';

export interface Fine {
  id: number;
  memberId: number;
  memberName: string;
  loanId: number | null;
  reason: FineReason;
  amount: number;
  note: string;
  createdOn: string;
  paidOn: string | null;
  waivedOn: string | null;
  waivedReason: string | null;
}

export interface NewFine {
  memberId: number;
  reason: FineReason;
  amount: number;
  note: string;
}

export const FINE_REASON_LABELS: Record<FineReason, string> = {
  late: 'Late',
  lost: 'Lost book',
  damage: 'Damage',
  other: 'Other',
};

export type MessageKind = 'reminder' | 'hold' | 'event' | 'general';

export interface Message {
  id: number;
  memberId: number;
  memberName: string;
  kind: MessageKind;
  subject: string;
  body: string;
  sentAt: string;
  readAt: string | null;
}

export const MESSAGE_KIND_LABELS: Record<MessageKind, string> = {
  reminder: 'Reminder',
  hold: 'Hold',
  event: 'Event',
  general: 'General',
};
