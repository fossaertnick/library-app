# Riverside Library

An app for the staff of a small public library: the catalogue, lending at the desk, members, events and buying new books.

- `server/`: the API. Express and TypeScript, data in memory, filled with example data at every start.
- `web/`: the screens. React with Vite.

## Start

Node 22 or newer is needed. Open two terminals:

```bash
cd server
npm install
npm run dev      # http://localhost:4000
```

```bash
cd web
npm install
npm run dev      # http://localhost:5175
```

A restart of the server puts the example data back.

## Checks

```bash
cd server
npm run check    # types
npm test
```

```bash
cd web
npm run build    # types and the build
```

## What it does

| Part | Pages |
|---|---|
| Lending | Desk (lend out and return with a barcode), loans, holds, books from other libraries |
| Collection | Catalogue, import from CSV, authors, genres, shelves, shelf checks, reading lists, reviews |
| People | Members, fines, messages, events, book clubs, announcements |
| Buying | Suggestions of members, orders, suppliers |
| Library | Start page, reports, activity, opening hours, settings |

## Rules

- How many books a member can borrow, and for how long, depends on the type of member. The numbers are in the settings.
- A member cannot borrow when the membership ended, when they are blocked, or when they owe more than the limit.
- A loan is never due on a day the library is closed.
- A late book costs an amount per day, up to a maximum per loan.
- A returned book goes to the first member in the queue and stays at the desk until the last day to collect it. After that day it goes to the next one.
- Waiving a fine always needs a reason; it stays with the fine.
- A new closing day moves the loans that are due and the holds to collect on that day to the next open day.
- A loan cannot be renewed when it is late or when somebody waits for the book.
- Reminders go out once before the due date and once after it. The server does this every hour.

## Structure

Every part of the server is a folder in `server/src/modules` with a model, a service with the rules, the routes, and a test. `server/src/lib` holds what they share. In `web/src`, every page has its own folder in `views`; calls to the API are in `api`, shared parts in `components` and `hooks`.
