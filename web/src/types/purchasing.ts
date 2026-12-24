export type SuggestionStatus = 'open' | 'approved' | 'declined';

export interface Suggestion {
  id: number;
  title: string;
  author: string;
  reason: string;
  memberId: number;
  memberName: string;
  votes: number[];
  status: SuggestionStatus;
  answer: string;
  createdOn: string;
}

export interface NewSuggestion {
  title: string;
  author: string;
  reason: string;
  memberId: number;
}

export interface Approval {
  supplierId: number;
  quantity: number;
  unitPrice: number;
  answer: string;
}

export interface Supplier {
  id: number;
  name: string;
  email: string;
  discountPercent: number;
}

export type SupplierInput = Omit<Supplier, 'id'>;

export type OrderStatus = 'draft' | 'sent' | 'received' | 'cancelled';

export interface OrderLine {
  id: number;
  bookId: number | null;
  title: string;
  quantity: number;
  unitPrice: number;
  received: number;
}

export interface Order {
  id: number;
  supplierId: number;
  supplierName: string;
  status: OrderStatus;
  createdOn: string;
  sentOn: string | null;
  receivedOn: string | null;
  lines: OrderLine[];
  total: number;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  draft: 'Draft',
  sent: 'On its way',
  received: 'Received',
  cancelled: 'Cancelled',
};
