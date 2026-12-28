import type {
  Hold,
  Loan,
  NewPartnerLoan,
  PartnerLoan,
  PartnerLoanStatus,
  RenewAllResult,
  ReturnCheck,
  ReturnResult,
} from '../types/lending';
import { http, query } from './client';

export const loansApi = {
  list: (late = false) => http.get<Loan[]>(`/loans${query({ late })}`),
  ofMember: (memberId: number) => http.get<{ open: Loan[]; history: Loan[] }>(`/members/${memberId}/loans`),
  lend: (memberId: number, barcode: string) => http.post<Loan>('/loans', { memberId, barcode }),
  return: (barcode: string, check?: ReturnCheck) => http.post<ReturnResult>('/loans/return', { barcode, ...check }),
  renew: (id: number) => http.post<Loan>(`/loans/${id}/renew`),
  renewAll: (memberId: number) => http.post<RenewAllResult>(`/members/${memberId}/renew-loans`),
};

export const holdsApi = {
  list: (filter: { memberId?: number; bookId?: number } = {}) => http.get<Hold[]>(`/holds${query(filter)}`),
  place: (memberId: number, bookId: number) => http.post<Hold>('/holds', { memberId, bookId }),
  toFront: (id: number) => http.post<Hold>(`/holds/${id}/front`),
  cancel: (id: number) => http.post<Hold>(`/holds/${id}/cancel`),
};

export const partnerLoansApi = {
  list: (all = false) => http.get<PartnerLoan[]>(`/partner-loans${query({ all })}`),
  request: (loan: NewPartnerLoan) => http.post<PartnerLoan>('/partner-loans', loan),
  advance: (id: number, status: PartnerLoanStatus, returnBy?: string) =>
    http.post<PartnerLoan>(`/partner-loans/${id}/status`, { status, returnBy }),
};
