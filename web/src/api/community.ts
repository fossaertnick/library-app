import type { Review } from '../types/books';
import type {
  Announcement,
  AnnouncementInput,
  EventDetail,
  EventInput,
  LibraryEvent,
  ReadingList,
  ReadingListDetail,
  ReadingListInput,
} from '../types/community';
import { http, query } from './client';

export const listsApi = {
  list: (ownerId?: number) => http.get<ReadingList[]>(`/lists${query({ ownerId })}`),
  get: (id: number) => http.get<ReadingListDetail>(`/lists/${id}`),
  create: (list: ReadingListInput) => http.post<ReadingList>('/lists', list),
  update: (id: number, list: ReadingListInput) => http.put<ReadingList>(`/lists/${id}`, list),
  remove: (id: number) => http.delete(`/lists/${id}`),
  addBook: (id: number, bookId: number) => http.post<ReadingListDetail>(`/lists/${id}/books`, { bookId }),
  removeBook: (id: number, bookId: number) => http.delete<ReadingListDetail>(`/lists/${id}/books/${bookId}`),
  moveBook: (id: number, bookId: number, direction: 'up' | 'down') =>
    http.post<ReadingListDetail>(`/lists/${id}/books/${bookId}/move`, { direction }),
};

export const reviewsApi = {
  ofBook: (bookId: number) => http.get<Review[]>(`/books/${bookId}/reviews`),
  add: (bookId: number, review: { memberId: number; rating: number; text: string }) =>
    http.post<Review>(`/books/${bookId}/reviews`, review),
  pending: () => http.get<Review[]>('/reviews/pending'),
  publish: (id: number) => http.post<Review>(`/reviews/${id}/publish`),
  hide: (id: number) => http.post<Review>(`/reviews/${id}/hide`),
};

export const eventsApi = {
  list: (past = false) => http.get<LibraryEvent[]>(`/events${query({ past })}`),
  get: (id: number) => http.get<EventDetail>(`/events/${id}`),
  create: (event: EventInput) => http.post<LibraryEvent>('/events', event),
  update: (id: number, event: EventInput) => http.put<LibraryEvent>(`/events/${id}`, event),
  cancel: (id: number) => http.post<LibraryEvent>(`/events/${id}/cancel`),
  register: (id: number, memberId: number) => http.post<EventDetail>(`/events/${id}/registrations`, { memberId }),
  unregister: (id: number, memberId: number) => http.delete<EventDetail>(`/events/${id}/registrations/${memberId}`),
  toggleAttendance: (id: number, memberId: number) =>
    http.post<EventDetail>(`/events/${id}/registrations/${memberId}/attendance`),
};

export const announcementsApi = {
  list: () => http.get<Announcement[]>('/announcements?all=true'),
  create: (announcement: AnnouncementInput) => http.post<Announcement>('/announcements', announcement),
  update: (id: number, announcement: AnnouncementInput) => http.put<Announcement>(`/announcements/${id}`, announcement),
  remove: (id: number) => http.delete(`/announcements/${id}`),
};
