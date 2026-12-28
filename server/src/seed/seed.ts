import { today, type Context } from '../context.js';
import { addDays, addMonths, weekdayOf } from '../lib/dates.js';
import { saveAnnouncement } from '../modules/announcements/announcement.service.js';
import { joinClub, planMeeting, saveClub } from '../modules/clubs/club.service.js';
import { createEvent, register } from '../modules/events/event.service.js';
import { placeHold } from '../modules/holds/hold.service.js';
import { addToList, createReadingList } from '../modules/lists/list.service.js';
import { lend, returnCopy } from '../modules/loans/loan.service.js';
import { addLine } from '../modules/orders/order.service.js';
import { requestPartnerLoan } from '../modules/partner-loans/partner-loan.service.js';
import { addReview, moderate } from '../modules/reviews/review.service.js';
import { suggest } from '../modules/suggestions/suggestion.service.js';
import { saveSupplier } from '../modules/suppliers/supplier.service.js';
import { SEED_BOOKS, SEED_GENRES } from './books.js';
import { SEED_AUTHORS, SEED_MEMBERS } from './people.js';

/** Fills an empty library with example data around today, so there is always something late, due and waiting. */
export function seed(ctx: Context): void {
  addCatalogue(ctx);
  addMembers(ctx);
  addLoans(ctx);
  addExtras(ctx);
}

/** The same data at another moment, to let loans start in the past. */
const at = (ctx: Context, daysAgo: number): Context => ({
  store: ctx.store,
  now: () => new Date(ctx.now().getTime() - daysAgo * 86_400_000),
});

function addCatalogue(ctx: Context): void {
  const { store } = ctx;
  for (const [name, color] of Object.entries(SEED_GENRES)) store.genres.insert({ name, color });
  for (const [name, author] of Object.entries(SEED_AUTHORS)) store.authors.insert({ name, ...author, biography: '' });
  const genres = store.genres.all();
  genres.forEach((genre, i) =>
    store.shelves.insert({ code: `${'ABCD'[Math.floor(i / 2)]}${(i % 2) + 1}`, floor: Math.floor(i / 4), description: genre.name, capacity: 40 }),
  );

  let number = 1000;
  for (const { copies, authors, genre, ...book } of SEED_BOOKS) {
    const genreId = genres.find((g) => g.name === genre)!.id;
    const { id } = store.books.insert({
      ...book,
      subtitle: '',
      isbn: null,
      language: book.language ?? 'English',
      genreId,
      authorIds: authors.map((name) => store.authors.first((a) => a.name === name)!.id),
      addedOn: addMonths(today(ctx), -6),
    });
    for (let i = 0; i < copies; i++) {
      store.copies.insert({
        bookId: id,
        barcode: `L${String(++number).padStart(5, '0')}`,
        shelfId: genreId, // one shelf per genre, in the same order
        condition: i === 0 ? 'good' : 'new',
        status: 'available',
        acquiredOn: addMonths(today(ctx), i === 0 ? -24 : -6),
        price: 12 + (id % 5) * 2.5,
      });
    }
  }
}

function addMembers(ctx: Context): void {
  SEED_MEMBERS.forEach((member, i) =>
    ctx.store.members.insert({
      cardNumber: `C${String(i + 1).padStart(4, '0')}`,
      name: member.name,
      email: `${member.name.toLowerCase().replace(' ', '.')}@example.org`,
      phone: `+32 470 00 00 ${String(i + 10)}`,
      type: member.type,
      joinedOn: addMonths(today(ctx), -member.joinedMonthsAgo),
      expiresOn: addMonths(today(ctx), member.monthsLeft),
      blockedReason: member.blockedReason ?? null,
      notes: '',
    }),
  );
}

function addLoans(ctx: Context): void {
  const copyOf = (title: string) => {
    const bookId = ctx.store.books.first((b) => b.title === title)!.id;
    return ctx.store.copies.first((c) => c.bookId === bookId && c.status === 'available')!.barcode;
  };
  // [title, member, days ago, days until the return]
  const history: [string, number, number, number][] = [
    ['The Quiet Harbour', 1, 95, 14],
    ['The Quiet Harbour', 3, 70, 20],
    ['Night Train to Vessel Street', 1, 62, 18],
    ['The Glass Orchard', 6, 55, 25],
    ['The Fox Who Counted', 5, 48, 10],
    ['Bread for Beginners', 2, 40, 21],
    ['The Quiet Harbour', 6, 38, 12],
  ];
  for (const [title, memberId, daysAgo, days] of history) {
    const barcode = copyOf(title);
    lend(at(ctx, daysAgo), memberId, barcode);
    returnCopy(at(ctx, daysAgo - days), barcode);
  }
  const running: [string, number, number][] = [
    ['Cold Tea', 2, 30], // late
    ['The Fox Who Forgot', 5, 20], // due soon
    ['Salt Roads', 3, 5],
    ['The Clockmaker of Vessel Street', 1, 2],
    ['The Glass Orchard', 8, 1],
  ];
  for (const [title, memberId, daysAgo] of running) lend(at(ctx, daysAgo), memberId, copyOf(title));

  const waitingFor = ctx.store.books.first((b) => b.title === 'Cold Tea')!.id;
  placeHold(ctx, 1, waitingFor);
  placeHold(ctx, 6, waitingFor);
}

function addExtras(ctx: Context): void {
  const day = today(ctx);
  addReview(at(ctx, 60), 1, { memberId: 1, rating: 5 });
  moderate(ctx, addReview(at(ctx, 30), 1, { memberId: 3, rating: 4, text: 'Slow start, wonderful end.' }).id, 'published');
  addReview(at(ctx, 1), 1, { memberId: 6, rating: 3, text: 'I expected more sea.' });

  const picks = createReadingList(ctx, { name: 'Staff picks', description: 'What we read ourselves this winter.' });
  for (const bookId of [1, 8, 14]) addToList(ctx, picks.id, bookId);
  const small = createReadingList(ctx, { name: 'Read aloud', description: 'For children from four years.' });
  for (const bookId of [15, 16, 17]) addToList(ctx, small.id, bookId);

  // never on a Sunday, when the library is closed
  const openDay = (days: number) => (weekdayOf(addDays(day, days)) === 6 ? addDays(day, days + 1) : addDays(day, days));
  const reading = createEvent(ctx, { title: 'Reading with Mira Holt', description: 'The author reads from her new book.', date: openDay(9), start: '19:00', end: '20:30', location: 'Reading room', capacity: 40 });
  createEvent(ctx, { title: 'Story hour', description: 'Stories for children from four to seven.', date: openDay(4), start: '14:00', end: '15:00', location: 'Children’s corner', capacity: 12 });
  for (const memberId of [1, 3, 6]) register(ctx, reading.id, memberId);

  const club = saveClub(ctx, { name: 'Night readers', description: 'Crime novels, once a month.', maxMembers: 12 });
  for (const memberId of [1, 2, 6]) joinClub(ctx, club.id, memberId);
  planMeeting(ctx, club.id, { date: openDay(20), start: '19:30', bookId: 8 });

  saveAnnouncement(ctx, { title: 'New self-service desk', body: 'You can now lend and return books yourself next to the entrance.', isPinned: true });
  saveAnnouncement(ctx, { title: 'Winter reading', body: 'Read five books before spring and get a bookmark.', until: addDays(day, 60) });

  const supplier = saveSupplier(ctx, { name: 'Bookhouse', email: 'orders@bookhouse.example', discountPercent: 10 });
  saveSupplier(ctx, { name: 'Paper Lane', email: 'hello@paperlane.example' });
  addLine(ctx, { supplierId: supplier.id, bookId: 10, quantity: 1, unitPrice: 17.5 });
  suggest(ctx, { memberId: 3, title: 'The Silver Orchard', author: 'Selma Quint', reason: 'The third book of the series.' });
  requestPartnerLoan(ctx, { memberId: 6, title: 'Tides of the Old Coast', author: 'Hanne Moor', partner: 'City Library' });
}
