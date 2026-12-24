export const CONDITIONS = ['new', 'good', 'worn', 'damaged'] as const;
export type Condition = (typeof CONDITIONS)[number];

export type CopyStatus = 'available' | 'on-loan' | 'on-hold' | 'lost' | 'withdrawn';

/** One physical book. */
export interface Copy {
  id: number;
  bookId: number;
  barcode: string;
  shelfId: number | null;
  condition: Condition;
  status: CopyStatus;
  acquiredOn: string;
  price: number | null;
}
