import { describe, expect, it } from 'vitest';
import { addBook, testContext } from '../../testing/fixtures.js';
import { addToList, createReadingList, getReadingList, listReadingLists, moveInList, removeFromList } from './list.service.js';

describe('reading lists', () => {
  it('shows public lists, those of the library first; a member list is private by default', () => {
    const { ctx, member } = testContext();
    createReadingList(ctx, { name: 'My summer', ownerId: member.id });
    createReadingList(ctx, { name: 'A shared one', ownerId: member.id, isPublic: true });
    createReadingList(ctx, { name: 'Staff picks' });
    expect(listReadingLists(ctx).map((l) => l.name)).toEqual(['Staff picks', 'A shared one']);
    expect(listReadingLists(ctx, member.id)).toHaveLength(2);
  });

  it('adds each book once and keeps the chosen order', () => {
    const { ctx, book } = testContext();
    const other = addBook(ctx, 'Other');
    const list = createReadingList(ctx, { name: 'Staff picks' });
    addToList(ctx, list.id, book.id);
    addToList(ctx, list.id, other.id);
    expect(() => addToList(ctx, list.id, book.id)).toThrow(/already/);
    moveInList(ctx, list.id, other.id, 'up');
    moveInList(ctx, list.id, other.id, 'up');
    expect(getReadingList(ctx, list.id).books.map((b) => b.title)).toEqual(['Other', 'The Quiet Harbour']);
    removeFromList(ctx, list.id, other.id);
    expect(() => moveInList(ctx, list.id, other.id, 'up')).toThrow(/not in the list/);
  });
});
