import { today, type Context } from '../../context.js';
import { conflict } from '../../lib/errors.js';
import { Input } from '../../lib/input.js';
import { sendMessage } from '../messages/message.service.js';
import { addToDraft } from '../orders/order.service.js';
import type { Suggestion } from './suggestion.model.js';

export function listSuggestions(ctx: Context, status?: string) {
  return ctx.store.suggestions
    .where((s) => !status || s.status === status)
    .sort((a, b) => b.votes.length - a.votes.length || b.id - a.id)
    .map((s) => ({ ...s, memberName: ctx.store.members.find(s.memberId)?.name ?? 'Former member' }));
}

/** A suggestion for a book that is in the catalogue already, or was suggested before, is refused. */
export function suggest(ctx: Context, body: unknown): Suggestion {
  const input = new Input(body);
  const memberId = ctx.store.members.get(input.int('memberId', 'The member', 1, Number.MAX_SAFE_INTEGER)).id;
  const title = input.text('title', 'The title');
  const same = (other: string) => other.toLowerCase() === title.toLowerCase();
  if (ctx.store.books.first((b) => same(b.title))) throw conflict(`"${title}" is in the catalogue already.`);
  if (ctx.store.suggestions.first((s) => s.status === 'open' && same(s.title))) {
    throw conflict(`"${title}" was suggested before. Vote for it instead.`);
  }
  return ctx.store.suggestions.insert({
    title,
    author: input.text('author', 'The author', 100),
    reason: input.optionalText('reason', 'The reason', 500),
    memberId,
    votes: [memberId],
    status: 'open',
    answer: '',
    createdOn: today(ctx),
  });
}

/** Votes for a suggestion, or takes the vote back. */
export function toggleVote(ctx: Context, id: number, memberId: number): Suggestion {
  const suggestion = openSuggestion(ctx, id);
  ctx.store.members.get(memberId);
  if (suggestion.memberId === memberId) throw conflict('This is your own suggestion.');
  suggestion.votes = suggestion.votes.includes(memberId)
    ? suggestion.votes.filter((v) => v !== memberId)
    : [...suggestion.votes, memberId];
  return suggestion;
}

function openSuggestion(ctx: Context, id: number): Suggestion {
  const suggestion = ctx.store.suggestions.get(id);
  if (suggestion.status !== 'open') throw conflict('This suggestion has an answer already.');
  return suggestion;
}

function answer(ctx: Context, suggestion: Suggestion, status: 'approved' | 'declined', text: string): Suggestion {
  suggestion.status = status;
  suggestion.answer = text;
  const subject = status === 'approved' ? `We are buying "${suggestion.title}"` : `We are not buying "${suggestion.title}"`;
  for (const memberId of suggestion.votes) {
    if (ctx.store.members.find(memberId)) sendMessage(ctx, memberId, 'general', subject, text || 'Thank you for the suggestion.');
  }
  return suggestion;
}

/** Approves a suggestion: the book is added to the draft order of a supplier. */
export function approve(ctx: Context, id: number, body: unknown): Suggestion {
  const input = new Input(body);
  const suggestion = openSuggestion(ctx, id);
  addToDraft(ctx, input.int('supplierId', 'The supplier', 1, Number.MAX_SAFE_INTEGER), {
    bookId: null,
    title: `${suggestion.title} – ${suggestion.author}`,
    quantity: input.optionalInt('quantity', 'The number', 1, 20) ?? 1,
    unitPrice: input.amount('unitPrice', 'The price', 1000),
  });
  return answer(ctx, suggestion, 'approved', input.optionalText('answer', 'The answer', 500));
}

export const decline = (ctx: Context, id: number, body: unknown): Suggestion =>
  answer(ctx, openSuggestion(ctx, id), 'declined', new Input(body).text('answer', 'The answer', 500));
