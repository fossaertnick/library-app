import type { Copy, CopyStatus } from './books';

export interface Shelf {
  id: number;
  code: string;
  floor: number;
  description: string;
  capacity: number;
  copyCount: number;
}

export type ShelfInput = Pick<Shelf, 'code' | 'floor' | 'description' | 'capacity'>;

export interface ShelfDetail extends Omit<Shelf, 'copyCount'> {
  copies: (Copy & { title: string })[];
}

export interface Stocktake {
  id: number;
  shelfId: number;
  shelfCode: string;
  startedOn: string;
  finishedOn: string | null;
  scannedCount: number;
}

export interface CheckedCopy {
  id: number;
  barcode: string;
  title: string;
  status: CopyStatus;
}

export interface StocktakeResult extends Omit<Stocktake, 'scannedCount'> {
  found: CheckedCopy[];
  missing: CheckedCopy[];
  misplaced: CheckedCopy[];
}
