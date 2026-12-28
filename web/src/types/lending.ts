import type { Condition } from './books';

export interface Loan {
  id: number;
  copyId: number;
  memberId: number;
  loanedOn: string;
  dueOn: string;
  returnedOn: string | null;
  renewals: number;
  bookId: number;
  title: string;
  barcode: string;
  memberName: string;
  daysLate: number;
  canRenew: boolean;
}

export interface RenewAllResult {
  renewed: number;
  skipped: { title: string; reason: string }[];
}

/** What the staff fills in when a book comes back. */
export interface ReturnCheck {
  condition: Condition;
  damageAmount: number;
}

export interface ReturnResult {
  title: string;
  memberName: string;
  fine: { id: number; amount: number } | null;
  damageFine: { id: number; amount: number } | null;
  keptFor: { memberName: string; hold: { pickupBy: string | null } } | null;
}

export interface Hold {
  id: number;
  bookId: number;
  memberId: number;
  placedAt: string;
  status: 'waiting' | 'ready' | 'collected' | 'cancelled' | 'expired';
  pickupBy: string | null;
  title: string;
  memberName: string;
  position: number | null;
  barcode: string | null;
}

export type PartnerLoanStatus = 'requested' | 'arrived' | 'with-member' | 'sent-back' | 'refused';

export interface PartnerLoan {
  id: number;
  title: string;
  author: string;
  partner: string;
  memberId: number;
  memberName: string;
  status: PartnerLoanStatus;
  requestedOn: string;
  returnBy: string | null;
  note: string;
  isLate: boolean;
  next: PartnerLoanStatus[];
}

export interface NewPartnerLoan {
  title: string;
  author: string;
  partner: string;
  memberId: number;
  note: string;
}

export const PARTNER_LOAN_LABELS: Record<PartnerLoanStatus, string> = {
  requested: 'Requested',
  arrived: 'At our desk',
  'with-member': 'With the member',
  'sent-back': 'Sent back',
  refused: 'Refused',
};
