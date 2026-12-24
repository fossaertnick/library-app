import { describe, expect, it } from 'vitest';
import { addMember, testContext } from '../../testing/fixtures.js';
import { approve, decline, listSuggestions, suggest, toggleVote } from './suggestion.service.js';

const idea = { memberId: 1, title: 'Low Tide', author: 'Iris Vane' };

describe('suggestions', () => {
  it('refuses a book the library has, and the same idea twice', () => {
    const { ctx } = testContext();
    expect(() => suggest(ctx, { ...idea, title: 'the quiet harbour' })).toThrow(/catalogue/);
    suggest(ctx, idea);
    expect(() => suggest(ctx, idea)).toThrow(/Vote/);
  });

  it('puts the suggestion with the most votes on top', () => {
    const { ctx } = testContext();
    const bob = addMember(ctx, 'Bob');
    const first = suggest(ctx, idea);
    suggest(ctx, { ...idea, title: 'High Tide' });
    toggleVote(ctx, first.id, bob.id);
    expect(listSuggestions(ctx, 'open').map((s) => s.title)).toEqual(['Low Tide', 'High Tide']);
    expect(toggleVote(ctx, first.id, bob.id).votes).toEqual([1]);
    expect(() => toggleVote(ctx, first.id, 1)).toThrow(/own/);
  });

  it('orders an approved book and tells everybody who voted', () => {
    const { ctx } = testContext();
    const supplier = ctx.store.suppliers.insert({ name: 'Bookhouse', email: 'a@b.org', discountPercent: 0 });
    const suggestion = suggest(ctx, idea);
    toggleVote(ctx, suggestion.id, addMember(ctx, 'Bob').id);
    approve(ctx, suggestion.id, { supplierId: supplier.id, unitPrice: 14 });
    expect(ctx.store.orders.get(1).lines).toMatchObject([{ title: 'Low Tide – Iris Vane', quantity: 1 }]);
    expect(ctx.store.messages.all()).toHaveLength(2);
    expect(() => decline(ctx, suggestion.id, { answer: 'No' })).toThrow(/already/);
  });

  it('needs an answer to decline', () => {
    const { ctx } = testContext();
    const suggestion = suggest(ctx, idea);
    expect(() => decline(ctx, suggestion.id, {})).toThrow(/answer is required/);
    expect(decline(ctx, suggestion.id, { answer: 'Out of print' }).status).toBe('declined');
  });
});
