export const ACTIVITY_AREAS = ['catalogue', 'lending', 'members', 'events', 'purchasing', 'settings'] as const;
export type ActivityArea = (typeof ACTIVITY_AREAS)[number];

/** One line in the activity log: what happened, and when. */
export interface ActivityEntry {
  id: number;
  at: string; // ISO timestamp
  area: ActivityArea;
  text: string;
}
