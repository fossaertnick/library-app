import type {
  Approval,
  NewSuggestion,
  Order,
  OrderStatus,
  Suggestion,
  SuggestionStatus,
  Supplier,
  SupplierInput,
} from '../types/purchasing';
import { http, query } from './client';

export const suggestionsApi = {
  list: (status: SuggestionStatus) => http.get<Suggestion[]>(`/suggestions${query({ status })}`),
  suggest: (suggestion: NewSuggestion) => http.post<Suggestion>('/suggestions', suggestion),
  vote: (id: number, memberId: number) => http.post<Suggestion>(`/suggestions/${id}/vote`, { memberId }),
  approve: (id: number, approval: Approval) => http.post<Suggestion>(`/suggestions/${id}/approve`, approval),
  decline: (id: number, answer: string) => http.post<Suggestion>(`/suggestions/${id}/decline`, { answer }),
};

export const suppliersApi = {
  list: () => http.get<Supplier[]>('/suppliers'),
  create: (supplier: SupplierInput) => http.post<Supplier>('/suppliers', supplier),
  update: (id: number, supplier: SupplierInput) => http.put<Supplier>(`/suppliers/${id}`, supplier),
  remove: (id: number) => http.delete(`/suppliers/${id}`),
};

export const ordersApi = {
  list: (status?: OrderStatus | '') => http.get<Order[]>(`/orders${query({ status })}`),
  get: (id: number) => http.get<Order>(`/orders/${id}`),
  addLine: (line: { supplierId: number; bookId: number; quantity: number; unitPrice: number }) =>
    http.post<Order>('/orders/lines', line),
  removeLine: (id: number, lineId: number) => http.delete<Order>(`/orders/${id}/lines/${lineId}`),
  send: (id: number) => http.post<Order>(`/orders/${id}/send`),
  cancel: (id: number) => http.post<Order>(`/orders/${id}/cancel`),
  receive: (id: number, lineId: number, quantity: number, shelfId: number | null) =>
    http.post<Order>(`/orders/${id}/lines/${lineId}/receive`, { quantity, shelfId }),
};
