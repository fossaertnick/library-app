import type { Author, AuthorDetail, AuthorInput } from '../types/authors';
import { http, query } from './client';

export const authorsApi = {
  list: (search = '') => http.get<Author[]>(`/authors${query({ search })}`),
  get: (id: number) => http.get<AuthorDetail>(`/authors/${id}`),
  create: (author: AuthorInput) => http.post<Author>('/authors', author),
  update: (id: number, author: AuthorInput) => http.put<Author>(`/authors/${id}`, author),
  merge: (id: number, otherId: number) => http.post<Author>(`/authors/${id}/merge`, { otherId }),
  remove: (id: number) => http.delete(`/authors/${id}`),
};
