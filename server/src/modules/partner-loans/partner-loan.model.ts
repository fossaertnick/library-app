export const PARTNER_LOAN_STATUSES = ['requested', 'arrived', 'with-member', 'sent-back', 'refused'] as const;
export type PartnerLoanStatus = (typeof PARTNER_LOAN_STATUSES)[number];

/** A book the library borrows from another library for one of its members. */
export interface PartnerLoan {
  id: number;
  title: string;
  author: string;
  partner: string; // the other library
  memberId: number;
  status: PartnerLoanStatus;
  requestedOn: string;
  returnBy: string | null; // when the partner wants it back
  note: string;
}
