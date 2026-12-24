import type { BookListItem } from './books';

export interface ReadingList {
  id: number;
  name: string;
  description: string;
  ownerId: number | null;
  ownerName: string | null;
  bookIds: number[];
  bookCount: number;
  isPublic: boolean;
  createdOn: string;
}

export interface ReadingListDetail extends ReadingList {
  books: BookListItem[];
}

export interface ReadingListInput {
  name: string;
  description: string;
  isPublic: boolean;
  ownerId?: number;
}

export interface LibraryEvent {
  id: number;
  title: string;
  description: string;
  date: string;
  start: string;
  end: string;
  location: string;
  capacity: number;
  isCancelled: boolean;
  registeredCount: number;
  waitingCount: number;
}

export type EventInput = Pick<LibraryEvent, 'title' | 'description' | 'date' | 'start' | 'end' | 'location' | 'capacity'>;

export interface Registration {
  memberId: number;
  memberName: string;
  registeredAt: string;
  status: 'registered' | 'waiting';
  attended: boolean;
}

export interface EventDetail extends LibraryEvent {
  registrations: Registration[];
}

export interface Announcement {
  id: number;
  title: string;
  body: string;
  isPinned: boolean;
  from: string;
  until: string | null;
}

export type AnnouncementInput = Omit<Announcement, 'id'>;
