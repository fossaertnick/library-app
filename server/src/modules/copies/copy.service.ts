import { today, type Context } from '../../context.js';
import { conflict, notFound } from '../../lib/errors.js';
import { Input } from '../../lib/input.js';
import { record } from '../activity/activity.service.js';
import { addFine } from '../fines/fine.service.js';
import { assignToNextHold } from '../holds/hold.service.js';
import { copiesOnShelf } from '../shelves/shelf.service.js';
import { CONDITIONS, type Condition, type Copy } from './copy.model.js';

export function copyByBarcode(ctx: Context, barcode: string): Copy {
  const copy = ctx.store.copies.first((c) => c.barcode.toLowerCase() === barcode.trim().toLowerCase());
  if (!copy) throw notFound(`No copy has the barcode ${barcode.trim()}.`);
  return copy;
}

const nextBarcode = (ctx: Context): string => {
  const numbers = ctx.store.copies.all().map((c) => Number(c.barcode.replace(/\D/g, '')));
  return `L${String(Math.max(1000, ...numbers) + 1).padStart(5, '0')}`;
};

function checkShelf(ctx: Context, shelfId: number): void {
  const shelf = ctx.store.shelves.get(shelfId);
  if (copiesOnShelf(ctx, shelfId).length >= shelf.capacity) throw conflict(`Shelf ${shelf.code} is full.`);
}

/** Adds one or more copies of a book, each with its own barcode. Someone who waits for the book gets the first. */
export function addCopies(ctx: Context, bookId: number, body: unknown): Copy[] {
  const book = ctx.store.books.get(bookId);
  const input = new Input(body);
  const count = input.optionalInt('count', 'The number of copies', 1, 20) ?? 1;
  const shelfId = input.optionalInt('shelfId', 'The shelf', 1, Number.MAX_SAFE_INTEGER);
  const condition = input.oneOf('condition', 'The condition', CONDITIONS, 'new');
  const price = input.has('price') && input.raw('price') !== null ? input.amount('price', 'The price', 1000) : null;

  const copies: Copy[] = [];
  for (let i = 0; i < count; i++) {
    if (shelfId !== null) checkShelf(ctx, shelfId);
    const copy = ctx.store.copies.insert({
      bookId,
      barcode: nextBarcode(ctx),
      shelfId,
      condition,
      status: 'available',
      acquiredOn: today(ctx),
      price,
    });
    assignToNextHold(ctx, copy);
    copies.push(copy);
  }
  record(ctx, 'catalogue', `${count} copy/copies of "${book.title}" added`);
  return copies;
}

export function changeCondition(ctx: Context, id: number, condition: Condition): Copy {
  const copy = ctx.store.copies.get(id);
  copy.condition = condition;
  return copy;
}

export function moveCopy(ctx: Context, id: number, shelfId: number): Copy {
  const copy = ctx.store.copies.get(id);
  if (copy.shelfId === shelfId) return copy;
  checkShelf(ctx, shelfId);
  copy.shelfId = shelfId;
  return copy;
}

/** Takes a copy out of the collection for good, e.g. because it is worn. */
export function withdrawCopy(ctx: Context, id: number): Copy {
  const copy = ctx.store.copies.get(id);
  if (copy.status === 'on-loan') throw conflict('This copy is on loan.');
  if (copy.status === 'on-hold') throw conflict('This copy is waiting for a member at the desk.');
  copy.status = 'withdrawn';
  record(ctx, 'catalogue', `Copy ${copy.barcode} withdrawn`);
  return copy;
}

/** Reports a copy as lost. When it was on loan, the loan ends and the member pays the price of the book. */
export function reportLost(ctx: Context, id: number): Copy {
  const copy = ctx.store.copies.get(id);
  if (copy.status === 'lost' || copy.status === 'withdrawn') throw conflict('This copy is not in the collection.');
  if (copy.status === 'on-hold') throw conflict('Cancel the hold on this copy first.');
  const loan = ctx.store.loans.first((l) => l.copyId === id && l.returnedOn === null);
  copy.status = 'lost';
  if (loan) {
    loan.returnedOn = today(ctx);
    addFine(ctx, {
      memberId: loan.memberId,
      loanId: loan.id,
      reason: 'lost',
      amount: copy.price ?? 15,
      note: ctx.store.books.get(copy.bookId).title,
    });
  }
  record(ctx, 'catalogue', `Copy ${copy.barcode} reported lost`);
  return copy;
}

/** A lost copy that turns up again; it goes to whoever waits for the book, or back to the shelf. */
export function reportFound(ctx: Context, id: number): Copy {
  const copy = ctx.store.copies.get(id);
  if (copy.status !== 'lost') throw conflict('This copy is not lost.');
  copy.status = 'available';
  assignToNextHold(ctx, copy);
  record(ctx, 'catalogue', `Copy ${copy.barcode} found again`);
  return copy;
}
