export interface Meeting {
  id: number;
  date: string;
  start: string;
  bookId: number;
  title: string;
}

export interface BookClub {
  id: number;
  name: string;
  description: string;
  maxMembers: number;
  memberCount: number;
  next: Meeting | null;
}

export interface BookClubDetail extends Omit<BookClub, 'memberCount'> {
  members: { id: number; name: string }[];
  meetings: Meeting[];
}

export type BookClubInput = Pick<BookClub, 'name' | 'description' | 'maxMembers'>;
export type NewMeeting = Pick<Meeting, 'date' | 'start' | 'bookId'>;
