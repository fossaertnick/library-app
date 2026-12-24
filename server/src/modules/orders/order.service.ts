import { today, type Context } from '../../context.js';
import { conflict, notFound } from '../../lib/errors.js';
import { Input } from '../../lib/input.js';
import { record } from '../activity/activity.service.js';
import { addCopies } from '../copies/copy.service.js';
import type { Order, OrderLine } from './order.model.js';

type NewLine = Pick<OrderLine, 'bookId' | 'title' | 'quantity' | 'unitPrice'>;

/** The total in euro, after the discount of the supplier. */
export function orderTotal(ctx: Context, order: Order): number {
  const gross = order.lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
  const discount = ctx.store.suppliers.get(order.supplierId).discountPercent;
  return Math.round(gross * (100 - discount)) / 100;
}

export const toOrderItem = (ctx: Context, order: Order) => ({
  ...order,
  supplierName: ctx.store.suppliers.get(order.supplierId).name,
  total: orderTotal(ctx, order),
});

export const listOrders = (ctx: Context, status?: string) =>
  ctx.store.orders
    .where((o) => !status || o.status === status)
    .reverse()
    .map((o) => toOrderItem(ctx, o));

/** Adds a line to the draft of a supplier, or starts a draft. The same book again raises the number. */
export function addToDraft(ctx: Context, supplierId: number, line: NewLine): Order {
  ctx.store.suppliers.get(supplierId);
  const order =
    ctx.store.orders.first((o) => o.supplierId === supplierId && o.status === 'draft') ??
    ctx.store.orders.insert({
      supplierId,
      status: 'draft',
      createdOn: today(ctx),
      sentOn: null,
      receivedOn: null,
      lines: [],
    });
  const same = order.lines.find((l) => (line.bookId === null ? l.title === line.title : l.bookId === line.bookId));
  if (same) {
    same.quantity += line.quantity;
    same.unitPrice = line.unitPrice;
  } else {
    order.lines.push({ ...line, id: Math.max(0, ...order.lines.map((l) => l.id)) + 1, received: 0 });
  }
  return order;
}

export function addLine(ctx: Context, body: unknown): Order {
  const input = new Input(body);
  const book = ctx.store.books.get(input.int('bookId', 'The book', 1, Number.MAX_SAFE_INTEGER));
  return addToDraft(ctx, input.int('supplierId', 'The supplier', 1, Number.MAX_SAFE_INTEGER), {
    bookId: book.id,
    title: book.title,
    quantity: input.int('quantity', 'The number', 1, 100),
    unitPrice: input.amount('unitPrice', 'The price', 1000),
  });
}

function draft(ctx: Context, id: number): Order {
  const order = ctx.store.orders.get(id);
  if (order.status !== 'draft') throw conflict('This order has been sent.');
  return order;
}

export function removeLine(ctx: Context, id: number, lineId: number): Order {
  const order = draft(ctx, id);
  order.lines = order.lines.filter((l) => l.id !== lineId);
  return order;
}

export function sendOrder(ctx: Context, id: number): Order {
  const order = draft(ctx, id);
  if (order.lines.length === 0) throw conflict('This order is empty.');
  order.status = 'sent';
  order.sentOn = today(ctx);
  record(ctx, 'purchasing', `Order ${order.id} sent to ${ctx.store.suppliers.get(order.supplierId).name}`);
  return order;
}

/** Cancels an order that has not been received, not even in part. */
export function cancelOrder(ctx: Context, id: number): Order {
  const order = ctx.store.orders.get(id);
  if (order.status === 'received' || order.status === 'cancelled') throw conflict('This order is closed.');
  if (order.lines.some((l) => l.received > 0)) throw conflict('Part of this order has been received.');
  order.status = 'cancelled';
  record(ctx, 'purchasing', `Order ${order.id} cancelled`);
  return order;
}

/**
 * Books in what the supplier delivered for one line. Books in the catalogue get new copies at once;
 * the order is received when every line is complete.
 */
export function receiveLine(ctx: Context, id: number, lineId: number, body: unknown): Order {
  const order = ctx.store.orders.get(id);
  if (order.status !== 'sent') throw conflict('This order is not on its way.');
  const line = order.lines.find((l) => l.id === lineId);
  if (!line) throw notFound('This line does not exist.');
  const open = line.quantity - line.received;
  if (open === 0) throw conflict('This line is complete.');
  const input = new Input(body);
  const quantity = input.int('quantity', 'The number', 1, open);
  const shelfId = input.optionalInt('shelfId', 'The shelf', 1, Number.MAX_SAFE_INTEGER);

  if (line.bookId !== null) addCopies(ctx, line.bookId, { count: quantity, shelfId, price: line.unitPrice });
  line.received += quantity;
  if (order.lines.every((l) => l.received === l.quantity)) {
    order.status = 'received';
    order.receivedOn = today(ctx);
    record(ctx, 'purchasing', `Order ${order.id} received`);
  }
  return order;
}
