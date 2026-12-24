export interface Book {
  id: number;
  title: string;
  subtitle: string;
  authorIds: number[];
  genreId: number | null;
  isbn: string | null; // 13 digits, without dashes
  year: number | null;
  language: string;
  pages: number | null;
  summary: string;
  addedOn: string;
}

export const BOOK_SORTS = ['title', 'year', 'added', 'popular'] as const;
export type BookSort = (typeof BOOK_SORTS)[number];

/** A book as shown in the catalogue. */
export interface BookListItem {
  id: number;
  title: string;
  subtitle: string;
  authors: string[];
  genre: { id: number; name: string; color: string } | null;
  year: number | null;
  language: string;
  copies: number;
  available: number;
  rating: number | null;
  timesLent: number;
}
