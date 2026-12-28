import type { BookClub, BookClubDetail, BookClubInput, NewMeeting } from '../types/clubs';
import { http } from './client';

export const clubsApi = {
  list: () => http.get<BookClub[]>('/clubs'),
  get: (id: number) => http.get<BookClubDetail>(`/clubs/${id}`),
  create: (club: BookClubInput) => http.post<{ id: number }>('/clubs', club),
  update: (id: number, club: BookClubInput) => http.put<{ id: number }>(`/clubs/${id}`, club),
  remove: (id: number) => http.delete(`/clubs/${id}`),
  join: (id: number, memberId: number) => http.post<BookClubDetail>(`/clubs/${id}/members`, { memberId }),
  leave: (id: number, memberId: number) => http.delete<BookClubDetail>(`/clubs/${id}/members/${memberId}`),
  plan: (id: number, meeting: NewMeeting) => http.post<BookClubDetail>(`/clubs/${id}/meetings`, meeting),
  cancelMeeting: (id: number, meetingId: number) => http.delete<BookClubDetail>(`/clubs/${id}/meetings/${meetingId}`),
};
