/** News on the start page, shown from the first to the last day. */
export interface Announcement {
  id: number;
  title: string;
  body: string;
  isPinned: boolean;
  from: string;
  until: string | null;
}
