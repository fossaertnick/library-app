import type { Fine, Member, MemberFilter, MemberInput, Message, MessageKind, NewFine } from '../types/members';
import { http, query } from './client';

export const membersApi = {
  list: (filter: MemberFilter = {}) => http.get<Member[]>(`/members${query({ ...filter })}`),
  exportUrl: (filter: MemberFilter) => `/api/members/export${query({ ...filter })}`,
  get: (id: number) => http.get<Member>(`/members/${id}`),
  register: (member: MemberInput) => http.post<Member>('/members', member),
  update: (id: number, member: MemberInput) => http.put<Member>(`/members/${id}`, member),
  renew: (id: number) => http.post<Member>(`/members/${id}/renew`),
  block: (id: number, reason: string) => http.post<Member>(`/members/${id}/block`, { reason }),
  unblock: (id: number) => http.post<Member>(`/members/${id}/unblock`),
  remove: (id: number) => http.delete(`/members/${id}`),
  borrowProblem: async (id: number) => (await http.get<{ problem: string | null }>(`/members/${id}/borrow-check`)).problem,
};

export const finesApi = {
  list: (filter: { memberId?: number; all?: boolean } = {}) =>
    http.get<Fine[]>(`/fines${query({ memberId: filter.memberId, open: filter.all ? 'false' : undefined })}`),
  add: (fine: NewFine) => http.post<Fine>('/fines', fine),
  pay: (id: number) => http.post<Fine>(`/fines/${id}/pay`),
  waive: (id: number, reason: string) => http.post<Fine>(`/fines/${id}/waive`, { reason }),
  payAll: (memberId: number) => http.post<{ paid: number; amount: number }>(`/members/${memberId}/pay-fines`),
};

export const messagesApi = {
  list: (filter: { memberId?: number; kind?: MessageKind | '' } = {}) => http.get<Message[]>(`/messages${query(filter)}`),
  send: (message: { subject: string; body: string; memberId?: number; type?: string }) =>
    http.post<{ sent: number }>('/messages', message),
  sendReminders: () => http.post<{ sent: number }>('/messages/reminders'),
  markRead: (id: number) => http.post<Message>(`/messages/${id}/read`),
};
