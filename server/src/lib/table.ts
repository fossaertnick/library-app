import { notFound } from './errors.js';

/** A list of records with a number as id, like one table of a database. */
export class Table<T extends { id: number }> {
  private rows: T[] = [];
  private nextId = 1;

  constructor(private readonly label: string) {}

  all(): readonly T[] {
    return this.rows;
  }

  where(test: (row: T) => boolean): T[] {
    return this.rows.filter(test);
  }

  first(test: (row: T) => boolean): T | undefined {
    return this.rows.find(test);
  }

  find(id: number): T | undefined {
    return this.rows.find((row) => row.id === id);
  }

  /** The record with this id; a "not found" error when it does not exist. */
  get(id: number): T {
    const row = this.find(id);
    if (!row) throw notFound(`This ${this.label} does not exist.`);
    return row;
  }

  insert(data: Omit<T, 'id'>): T {
    const row = { ...data, id: this.nextId++ } as T;
    this.rows.push(row);
    return row;
  }

  remove(id: number): void {
    this.get(id);
    this.rows = this.rows.filter((row) => row.id !== id);
  }

  removeWhere(test: (row: T) => boolean): number {
    const before = this.rows.length;
    this.rows = this.rows.filter((row) => !test(row));
    return before - this.rows.length;
  }
}
