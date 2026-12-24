import { describe, expect, it } from 'vitest';
import { testContext } from '../../testing/fixtures.js';
import { deleteSupplier, saveSupplier } from '../suppliers/supplier.service.js';
import { addLine, addToDraft, cancelOrder, orderTotal, receiveLine, removeLine, sendOrder } from './order.service.js';

function withDraft() {
  const base = testContext();
  const supplier = saveSupplier(base.ctx, { name: 'Bookhouse', email: 'orders@example.org', discountPercent: 10 });
  const order = addLine(base.ctx, { supplierId: supplier.id, bookId: base.book.id, quantity: 2, unitPrice: 10 });
  return { ...base, supplier, order };
}

describe('orders', () => {
  it('collects lines in one draft per supplier and takes off the discount', () => {
    const { ctx, order, supplier, book } = withDraft();
    addLine(ctx, { supplierId: supplier.id, bookId: book.id, quantity: 1, unitPrice: 12 });
    addToDraft(ctx, supplier.id, { bookId: null, title: 'New book', quantity: 1, unitPrice: 20 });
    expect(order.lines.map((l) => [l.id, l.quantity])).toEqual([[1, 3], [2, 1]]);
    expect(orderTotal(ctx, order)).toBe(50.4);
  });

  it('makes copies of what comes in and closes when all is there', () => {
    const { ctx, order, book } = withDraft();
    expect(() => receiveLine(ctx, order.id, 1, { quantity: 1 })).toThrow(/not on its way/);
    sendOrder(ctx, order.id);
    receiveLine(ctx, order.id, 1, { quantity: 1, shelfId: 1 });
    expect(order.status).toBe('sent');
    expect(() => cancelOrder(ctx, order.id)).toThrow(/Part/);
    expect(() => receiveLine(ctx, order.id, 1, { quantity: 2 })).toThrow(/from 1 to 1/);
    receiveLine(ctx, order.id, 1, { quantity: 1 });
    expect(order).toMatchObject({ status: 'received', receivedOn: '2026-12-01' });
    expect(ctx.store.copies.where((c) => c.bookId === book.id)).toHaveLength(3);
  });

  it('cannot change after it is sent, or be sent empty', () => {
    const { ctx, order, supplier } = withDraft();
    removeLine(ctx, order.id, 1);
    expect(() => sendOrder(ctx, order.id)).toThrow(/empty/);
    addToDraft(ctx, supplier.id, { bookId: null, title: 'New book', quantity: 1, unitPrice: 20 });
    sendOrder(ctx, order.id);
    expect(() => removeLine(ctx, order.id, 1)).toThrow(/sent/);
    expect(cancelOrder(ctx, order.id).status).toBe('cancelled');
    expect(() => deleteSupplier(ctx, supplier.id)).toThrow(/has orders/);
  });
});
