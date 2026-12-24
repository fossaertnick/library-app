export interface Author {
  id: number;
  name: string;
  born: number | null;
  country: string;
  biography: string;
}

export interface AuthorSummary extends Author {
  bookCount: number;
}
