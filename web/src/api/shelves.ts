import type { Shelf, ShelfDetail, ShelfInput, Stocktake, StocktakeResult } from '../types/shelves';
import { http } from './client';

export const shelvesApi = {
  list: () => http.get<Shelf[]>('/shelves'),
  get: (id: number) => http.get<ShelfDetail>(`/shelves/${id}`),
  create: (shelf: ShelfInput) => http.post<Shelf>('/shelves', shelf),
  update: (id: number, shelf: ShelfInput) => http.put<Shelf>(`/shelves/${id}`, shelf),
  empty: (id: number, targetId: number) => http.post<{ moved: number }>(`/shelves/${id}/empty`, { targetId }),
  remove: (id: number) => http.delete(`/shelves/${id}`),
};

export const stocktakesApi = {
  list: () => http.get<Stocktake[]>('/stocktakes'),
  get: (id: number) => http.get<StocktakeResult>(`/stocktakes/${id}`),
  start: (shelfId: number) => http.post<{ id: number }>('/stocktakes', { shelfId }),
  scan: (id: number, barcode: string) => http.post<StocktakeResult>(`/stocktakes/${id}/scan`, { barcode }),
  finish: (id: number, reportMissing: boolean) => http.post<StocktakeResult>(`/stocktakes/${id}/finish`, { reportMissing }),
};
