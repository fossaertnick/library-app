export type HoldStatus = 'waiting' | 'ready' | 'collected' | 'cancelled' | 'expired';

/** A member who waits for a book. When a copy comes in, it is kept at the desk until pickupBy. */
export interface Hold {
  id: number;
  bookId: number;
  memberId: number;
  placedAt: string; // ISO timestamp; the order of the queue
  status: HoldStatus;
  copyId: number | null; // the copy at the desk
  pickupBy: string | null;
}

export interface HoldItem extends Hold {
  title: string;
  memberName: string;
  position: number | null; // place in the queue while waiting
  barcode: string | null;
}
