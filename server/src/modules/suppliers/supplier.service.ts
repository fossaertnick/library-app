import type { Context } from '../../context.js';
import { conflict } from '../../lib/errors.js';
import { Input } from '../../lib/input.js';
import type { Supplier } from './supplier.model.js';

export const listSuppliers = (ctx: Context): Supplier[] =>
  ctx.store.suppliers.where(() => true).sort((a, b) => a.name.localeCompare(b.name));

export function saveSupplier(ctx: Context, body: unknown, id?: number): Supplier {
  const input = new Input(body);
  const data = {
    name: input.text('name', 'The name', 80),
    email: input.text('email', 'The e-mail address', 120),
    discountPercent: input.optionalInt('discountPercent', 'The discount', 0, 80) ?? 0,
  };
  return id === undefined ? ctx.store.suppliers.insert(data) : Object.assign(ctx.store.suppliers.get(id), data);
}

export function deleteSupplier(ctx: Context, id: number): void {
  if (ctx.store.orders.first((o) => o.supplierId === id)) throw conflict('This supplier has orders.');
  ctx.store.suppliers.remove(id);
}
