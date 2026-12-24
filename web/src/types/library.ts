import type { Announcement } from './community';
import type { MemberType } from './members';

export interface Dashboard {
  libraryName: string;
  date: string;
  isClosed: boolean;
  lentToday: number;
  returnedToday: number;
  openLoans: number;
  dueToday: number;
  late: number;
  readyHolds: number;
  pendingReviews: number;
  openSuggestions: number;
  openOrders: number;
  expiringMembers: number;
  announcements: Announcement[];
  nextEvents: { id: number; title: string; date: string; start: string; registeredCount: number; capacity: number }[];
}

export type ActivityArea = 'catalogue' | 'lending' | 'members' | 'events' | 'purchasing' | 'settings';

export interface ActivityPage {
  entries: { id: number; at: string; area: ActivityArea; text: string }[];
  total: number;
  pages: number;
}

export interface LendingRule {
  maxLoans: number;
  loanDays: number;
  maxRenewals: number;
}

export interface Settings {
  libraryName: string;
  rules: Record<MemberType, LendingRule>;
  finePerDay: number;
  maxFinePerLoan: number;
  blockAboveAmount: number;
  holdPickupDays: number;
  maxHolds: number;
  reminderDaysBefore: number;
}

export interface ClosingDay {
  id: number;
  date: string;
  reason: string;
}

export interface OpeningHours {
  week: { day: string; hours: string }[];
  closedToday: boolean;
  closingDays: ClosingDay[];
}

export interface MonthReport {
  month: string;
  loans: number;
  returns: number;
}

export interface PopularBook {
  bookId: number;
  title: string;
  loans: number;
}

export interface GenreReport {
  genreId: number;
  name: string;
  color: string;
  books: number;
  loans: number;
}

export interface UnusedCopy {
  copyId: number;
  barcode: string;
  title: string;
  lastLoan: string | null;
}
