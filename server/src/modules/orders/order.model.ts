export type OrderStatus = 'draft' | 'sent' | 'received' | 'cancelled';

export interface OrderLine {
  id: number;
  bookId: number | null; // null = not in the catalogue yet
  title: string;
  quantity: number;
  unitPrice: number;
  received: number;
}

/** An order at a supplier. Every supplier has at most one draft, to which lines are added until it is sent. */
export interface Order {
  id: number;
  supplierId: number;
  status: OrderStatus;
  createdOn: string;
  sentOn: string | null;
  receivedOn: string | null;
  lines: OrderLine[];
}
