/** A day on which the library is closed, on top of the weekly closing day. */
export interface ClosingDay {
  id: number;
  date: string;
  reason: string;
}

// 0 = Monday ... 6 = Sunday
export const WEEKLY_CLOSED_DAY = 6;

export const OPENING_HOURS: readonly { day: string; hours: string }[] = [
  { day: 'Monday', hours: '13:00 – 19:00' },
  { day: 'Tuesday', hours: '10:00 – 19:00' },
  { day: 'Wednesday', hours: '10:00 – 19:00' },
  { day: 'Thursday', hours: '10:00 – 21:00' },
  { day: 'Friday', hours: '10:00 – 19:00' },
  { day: 'Saturday', hours: '10:00 – 17:00' },
  { day: 'Sunday', hours: 'Closed' },
];
