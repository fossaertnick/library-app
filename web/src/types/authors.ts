export interface Author {
  id: number;
  name: string;
  born: number | null;
  country: string;
  biography: string;
  bookCount: number;
}

export interface AuthorDetail extends Omit<Author, 'bookCount'> {
  books: { id: number; title: string; year: number | null }[];
}

export type AuthorInput = Pick<Author, 'name' | 'born' | 'country' | 'biography'>;
