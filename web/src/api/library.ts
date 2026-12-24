import type {
  ActivityArea,
  ActivityPage,
  ClosingDay,
  Dashboard,
  GenreReport,
  MonthReport,
  OpeningHours,
  PopularBook,
  Settings,
  UnusedCopy,
} from '../types/library';
import { http, query } from './client';

export const libraryApi = {
  dashboard: () => http.get<Dashboard>('/dashboard'),
  activity: (area: ActivityArea | '', page: number) => http.get<ActivityPage>(`/activity${query({ area, page })}`),
};

export const settingsApi = {
  get: () => http.get<Settings>('/settings'),
  save: (settings: Settings) => http.put<Settings>('/settings', settings),
  reset: () => http.post<Settings>('/settings/reset'),
  openingHours: () => http.get<OpeningHours>('/opening-hours'),
  addClosingDay: (date: string, reason: string) =>
    http.post<{ closingDay: ClosingDay; movedLoans: number }>('/closing-days', { date, reason }),
  removeClosingDay: (id: number) => http.delete(`/closing-days/${id}`),
};

export const reportsApi = {
  loans: () => http.get<MonthReport[]>('/reports/loans'),
  loansCsvUrl: '/api/reports/loans.csv',
  popular: (months: number) => http.get<PopularBook[]>(`/reports/popular${query({ months })}`),
  genres: () => http.get<GenreReport[]>('/reports/genres'),
  unused: () => http.get<UnusedCopy[]>('/reports/unused'),
};
