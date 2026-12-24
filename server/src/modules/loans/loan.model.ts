export interface Loan {
  id: number;
  copyId: number;
  memberId: number;
  loanedOn: string;
  dueOn: string;
  returnedOn: string | null;
  renewals: number;
}

/** A loan with the names the screens show. */
export interface LoanItem extends Loan {
  bookId: number;
  title: string;
  barcode: string;
  memberName: string;
  daysLate: number;
  canRenew: boolean;
}
