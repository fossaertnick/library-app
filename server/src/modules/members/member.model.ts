export const MEMBER_TYPES = ['adult', 'student', 'youth'] as const;
export type MemberType = (typeof MEMBER_TYPES)[number];

export interface Member {
  id: number;
  cardNumber: string;
  name: string;
  email: string;
  phone: string;
  type: MemberType;
  joinedOn: string;
  expiresOn: string;
  blockedReason: string | null; // filled in while the member cannot borrow
  notes: string; // for the staff only
}

export type MemberState = 'active' | 'expired' | 'blocked';

export interface MemberListItem extends Member {
  state: MemberState;
  loans: number;
  late: number;
  owes: number;
}
