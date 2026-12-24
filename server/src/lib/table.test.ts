import { describe, expect, it } from 'vitest';
import { Table } from './table.js';

describe('Table', () => {
  it('gives every record the next id, also after removing one', () => {
    const table = new Table<{ id: number; name: string }>('thing');
    table.insert({ name: 'a' });
    const b = table.insert({ name: 'b' });
    table.remove(b.id);
    expect(table.insert({ name: 'c' }).id).toBe(3);
    expect(table.all().map((r) => r.name)).toEqual(['a', 'c']);
  });

  it('names the kind of record that is missing', () => {
    const table = new Table<{ id: number }>('thing');
    expect(() => table.get(7)).toThrow('This thing does not exist.');
    expect(() => table.remove(7)).toThrow('This thing does not exist.');
  });
});
