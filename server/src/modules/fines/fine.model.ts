export const FINE_REASONS = ['late', 'lost', 'damage', 'other'] as const;
export type FineReason = (typeof FINE_REASONS)[number];

export interface Fine {
  id: number;
  memberId: number;
  loanId: number | null;
  reason: FineReason;
  amount: number; // euro
  note: string;
  createdOn: string;
  paidOn: string | null;
  waivedOn: string | null; // the member does not have to pay
  waivedReason: string | null;
}
