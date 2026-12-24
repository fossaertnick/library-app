const euroFormat = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR' });
const dayFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const momentFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
const monthFormat = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' });

export const euro = (amount: number): string => euroFormat.format(amount);
export const day = (value: string | null): string => (value ? dayFormat.format(new Date(`${value}T00:00:00Z`)) : '–');
export const moment = (value: string): string => momentFormat.format(new Date(value));
export const month = (value: string): string => monthFormat.format(new Date(`${value}-01T00:00:00Z`));

/** "1 book", "3 books". */
export const count = (number: number, one: string, many = `${one}s`): string => `${number} ${number === 1 ? one : many}`;
