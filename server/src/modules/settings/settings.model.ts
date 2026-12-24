import type { MemberType } from '../members/member.model.js';

export interface LendingRule {
  maxLoans: number;
  loanDays: number;
  maxRenewals: number;
}

export interface Settings {
  libraryName: string;
  rules: Record<MemberType, LendingRule>;
  finePerDay: number; // euro per day a book is late
  maxFinePerLoan: number; // a late fine never gets higher than this
  blockAboveAmount: number; // members who owe more cannot borrow
  holdPickupDays: number; // how long a book waits for the member at the desk
  maxHolds: number;
  reminderDaysBefore: number;
}

export const DEFAULT_SETTINGS: Settings = {
  libraryName: 'Riverside Library',
  rules: {
    adult: { maxLoans: 10, loanDays: 21, maxRenewals: 2 },
    student: { maxLoans: 15, loanDays: 28, maxRenewals: 3 },
    youth: { maxLoans: 6, loanDays: 21, maxRenewals: 2 },
  },
  finePerDay: 0.2,
  maxFinePerLoan: 8,
  blockAboveAmount: 10,
  holdPickupDays: 7,
  maxHolds: 5,
  reminderDaysBefore: 3,
};
