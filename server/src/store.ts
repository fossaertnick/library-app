import { Table } from './lib/table.js';
import type { ActivityEntry } from './modules/activity/activity.model.js';
import type { Announcement } from './modules/announcements/announcement.model.js';
import type { Author } from './modules/authors/author.model.js';
import type { Book } from './modules/books/book.model.js';
import type { ClosingDay } from './modules/calendar/calendar.model.js';
import type { Copy } from './modules/copies/copy.model.js';
import type { LibraryEvent } from './modules/events/event.model.js';
import type { Fine } from './modules/fines/fine.model.js';
import type { Genre } from './modules/genres/genre.model.js';
import type { Hold } from './modules/holds/hold.model.js';
import type { ReadingList } from './modules/lists/list.model.js';
import type { Loan } from './modules/loans/loan.model.js';
import type { Member } from './modules/members/member.model.js';
import type { Message } from './modules/messages/message.model.js';
import type { Order } from './modules/orders/order.model.js';
import type { PartnerLoan } from './modules/partner-loans/partner-loan.model.js';
import type { Review } from './modules/reviews/review.model.js';
import { DEFAULT_SETTINGS, type Settings } from './modules/settings/settings.model.js';
import type { Shelf } from './modules/shelves/shelf.model.js';
import type { Stocktake } from './modules/stocktakes/stocktake.model.js';
import type { Suggestion } from './modules/suggestions/suggestion.model.js';
import type { Supplier } from './modules/suppliers/supplier.model.js';

/** All data of the library, kept in memory: a restart brings back the seed data. */
export class Store {
  readonly activity = new Table<ActivityEntry>('activity entry');
  readonly announcements = new Table<Announcement>('announcement');
  readonly authors = new Table<Author>('author');
  readonly books = new Table<Book>('book');
  readonly closingDays = new Table<ClosingDay>('closing day');
  readonly copies = new Table<Copy>('copy');
  readonly events = new Table<LibraryEvent>('event');
  readonly fines = new Table<Fine>('fine');
  readonly genres = new Table<Genre>('genre');
  readonly holds = new Table<Hold>('hold');
  readonly lists = new Table<ReadingList>('reading list');
  readonly loans = new Table<Loan>('loan');
  readonly members = new Table<Member>('member');
  readonly messages = new Table<Message>('message');
  readonly orders = new Table<Order>('order');
  readonly partnerLoans = new Table<PartnerLoan>('partner loan');
  readonly reviews = new Table<Review>('review');
  readonly shelves = new Table<Shelf>('shelf');
  readonly stocktakes = new Table<Stocktake>('stocktake');
  readonly suggestions = new Table<Suggestion>('suggestion');
  readonly suppliers = new Table<Supplier>('supplier');
  settings: Settings = structuredClone(DEFAULT_SETTINGS);
}
