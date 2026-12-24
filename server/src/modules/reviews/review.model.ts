export type ReviewStatus = 'pending' | 'published' | 'hidden';

export interface Review {
  id: number;
  bookId: number;
  memberId: number;
  rating: number; // 1 to 5
  text: string;
  status: ReviewStatus;
  createdOn: string;
}
