import type { BookDetail, BookFilter, BookInput, BookListItem, Condition, Copy, ImportResult, NewCopies } from '../types/books';
import { http, query } from './client';

export const booksApi = {
  list: (filter: BookFilter = {}) => http.get<BookListItem[]>(`/books${query({ ...filter })}`),
  languages: () => http.get<string[]>('/books/languages'),
  get: (id: number) => http.get<BookDetail>(`/books/${id}`),
  similar: (id: number) => http.get<BookListItem[]>(`/books/${id}/similar`),
  create: (book: BookInput) => http.post<{ id: number }>('/books', book),
  update: (id: number, book: BookInput) => http.put<{ id: number }>(`/books/${id}`, book),
  remove: (id: number) => http.delete(`/books/${id}`),
  importCsv: (csv: string) => http.post<ImportResult>('/import/books', { csv }),
};

export const copiesApi = {
  scan: (barcode: string) => http.get<Copy & { title: string }>(`/copies/scan${query({ barcode })}`),
  add: (bookId: number, copies: NewCopies) => http.post<Copy[]>(`/books/${bookId}/copies`, copies),
  setCondition: (id: number, condition: Condition) => http.patch<Copy>(`/copies/${id}/condition`, { condition }),
  move: (id: number, shelfId: number) => http.patch<Copy>(`/copies/${id}/shelf`, { shelfId }),
  withdraw: (id: number) => http.post<Copy>(`/copies/${id}/withdraw`),
  lost: (id: number) => http.post<Copy>(`/copies/${id}/lost`),
  found: (id: number) => http.post<Copy>(`/copies/${id}/found`),
};
