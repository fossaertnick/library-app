/** A list of books: made by the staff, or by a member for themselves. */
export interface ReadingList {
  id: number;
  name: string;
  description: string;
  ownerId: number | null; // null = made by the library
  bookIds: number[]; // in the order of the list
  isPublic: boolean;
  createdOn: string;
}
