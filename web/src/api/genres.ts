import type { Genre } from '../types/books';
import { http } from './client';

type GenreInput = Pick<Genre, 'name' | 'color'>;

export const genresApi = {
  list: () => http.get<Genre[]>('/genres'),
  create: (genre: GenreInput) => http.post<Genre>('/genres', genre),
  update: (id: number, genre: GenreInput) => http.put<Genre>(`/genres/${id}`, genre),
  remove: (id: number) => http.delete(`/genres/${id}`),
};
