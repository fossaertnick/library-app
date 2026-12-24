export interface Genre {
  id: number;
  name: string;
  color: string;
  bookCount: number;
}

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

export type Condition = 'new' | 'good' | 'worn' | 'damaged';
export type CopyStatus = 'available' | 'on-loan' | 'on-hold' | 'lost' | 'withdrawn';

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

export interface CopyOfBook extends Copy {
  shelf: string | null;
  dueOn: string | null;
}

export interface BookDetail extends BookListItem {
  isbn: string | null;
  pages: number | null;
  summary: string;
  addedOn: string;
  authorIds: number[];
  genreId: number | null;
  copyList: CopyOfBook[];
  waiting: number;
}

export interface BookInput {
  title: string;
  subtitle: string;
  authorIds: number[];
  genreId: number | null;
  isbn: string;
  year: number | null;
  language: string;
  pages: number | null;
  summary: string;
}

export type BookSort = 'title' | 'year' | 'added' | 'popular';

export interface BookFilter {
  search?: string;
  genreId?: number | null;
  authorId?: number;
  language?: string;
  available?: boolean;
  sort?: BookSort;
}

export interface NewCopies {
  count: number;
  shelfId: number | null;
  condition: Condition;
  price: number | null;
}

export const CONDITION_LABELS: Record<Condition, string> = {
  new: 'New',
  good: 'Good',
  worn: 'Worn',
  damaged: 'Damaged',
};

export const COPY_STATUS_LABELS: Record<CopyStatus, string> = {
  available: 'On the shelf',
  'on-loan': 'On loan',
  'on-hold': 'Kept at the desk',
  lost: 'Lost',
  withdrawn: 'Withdrawn',
};

export interface Review {
  id: number;
  bookId: number;
  memberId: number;
  rating: number;
  text: string;
  status: 'pending' | 'published' | 'hidden';
  createdOn: string;
  title: string;
  memberName: string;
}

export interface ImportResult {
  added: number;
  skipped: { line: number; reason: string }[];
}
