import { isDay } from './dates.js';
import { invalid } from './errors.js';

/** Reads and checks the fields of a request body; the first field that is wrong gives a readable message. */
export class Input {
  private readonly data: Record<string, unknown>;

  constructor(body: unknown) {
    this.data = body !== null && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  }

  has(field: string): boolean {
    return this.data[field] !== undefined;
  }

  raw(field: string): unknown {
    return this.data[field];
  }

  /** Required text, without spaces around it. */
  text(field: string, label: string, max = 200): string {
    const value = this.optionalText(field, label, max);
    if (!value) throw invalid(`${label} is required.`);
    return value;
  }

  optionalText(field: string, label: string, max = 200): string {
    const value = this.data[field];
    if (value === undefined || value === null) return '';
    if (typeof value !== 'string') throw invalid(`${label} must be text.`);
    const text = value.trim();
    if (text.length > max) throw invalid(`${label} can have at most ${max} characters.`);
    return text;
  }

  int(field: string, label: string, min: number, max: number): number {
    const value = this.optionalInt(field, label, min, max);
    if (value === null) throw invalid(`${label} is required.`);
    return value;
  }

  optionalInt(field: string, label: string, min: number, max: number): number | null {
    const value = this.data[field];
    if (value === undefined || value === null || value === '') return null;
    const number = Number(value);
    if (!Number.isInteger(number) || number < min || number > max) {
      throw invalid(`${label} must be a whole number from ${min} to ${max}.`);
    }
    return number;
  }

  /** An amount in euro, rounded to cents. */
  amount(field: string, label: string, max = 10_000): number {
    const value = this.data[field];
    const number = Number(value);
    if (value === undefined || value === null || value === '' || !Number.isFinite(number) || number < 0 || number > max) {
      throw invalid(`${label} must be an amount from 0 to ${max}.`);
    }
    return Math.round(number * 100) / 100;
  }

  day(field: string, label: string): string {
    const value = this.optionalDay(field, label);
    if (value === null) throw invalid(`${label} is required.`);
    return value;
  }

  optionalDay(field: string, label: string): string | null {
    const value = this.data[field];
    if (value === undefined || value === null || value === '') return null;
    if (!isDay(value)) throw invalid(`${label} must be a valid date.`);
    return value;
  }

  time(field: string, label: string): string {
    const value = this.data[field];
    if (typeof value !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
      throw invalid(`${label} must be a time such as 14:30.`);
    }
    return value;
  }

  oneOf<T extends string>(field: string, label: string, choices: readonly T[], fallback?: T): T {
    const value = this.data[field];
    if (value === undefined && fallback !== undefined) return fallback;
    if (!choices.includes(value as T)) throw invalid(`${label} must be one of: ${choices.join(', ')}.`);
    return value as T;
  }

  flag(field: string, fallback = false): boolean {
    const value = this.data[field];
    return typeof value === 'boolean' ? value : fallback;
  }

  ids(field: string, label: string): number[] {
    const value = this.data[field];
    if (value === undefined) return [];
    if (!Array.isArray(value) || !value.every((id) => Number.isInteger(id) && id > 0)) {
      throw invalid(`${label} must be a list of ids.`);
    }
    return [...new Set(value as number[])];
  }
}
