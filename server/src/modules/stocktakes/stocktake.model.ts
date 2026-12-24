/** Checking one shelf: every book that stands there is scanned, and the result shows what is missing. */
export interface Stocktake {
  id: number;
  shelfId: number;
  startedOn: string;
  finishedOn: string | null;
  scanned: string[]; // barcodes
}
