export interface Meeting {
  id: number;
  date: string;
  start: string; // HH:MM
  bookId: number; // the book everybody reads for this meeting
}

/** A group of members who read the same book and meet to talk about it. */
export interface BookClub {
  id: number;
  name: string;
  description: string;
  maxMembers: number;
  memberIds: number[];
  meetings: Meeting[];
}
