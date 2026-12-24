export const SUGGESTION_STATUSES = ['open', 'approved', 'declined'] as const;
export type SuggestionStatus = (typeof SUGGESTION_STATUSES)[number];

/** A book a member would like the library to buy. */
export interface Suggestion {
  id: number;
  title: string;
  author: string;
  reason: string;
  memberId: number;
  votes: number[]; // members who want it too
  status: SuggestionStatus;
  answer: string;
  createdOn: string;
}
