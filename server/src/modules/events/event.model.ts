export interface Registration {
  memberId: number;
  registeredAt: string; // ISO timestamp
  status: 'registered' | 'waiting';
  attended: boolean;
}

export interface LibraryEvent {
  id: number;
  title: string;
  description: string;
  date: string;
  start: string; // HH:MM
  end: string;
  location: string;
  capacity: number;
  isCancelled: boolean;
  registrations: Registration[];
}
