export const MESSAGE_KINDS = ['reminder', 'hold', 'event', 'general'] as const;
export type MessageKind = (typeof MESSAGE_KINDS)[number];

/** A message from the library to a member. */
export interface Message {
  id: number;
  memberId: number;
  kind: MessageKind;
  subject: string;
  body: string;
  sentAt: string; // ISO timestamp
  readAt: string | null;
  reference: string | null; // stops the daily tasks from sending the same reminder twice
}
