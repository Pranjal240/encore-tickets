# Encore: Event Ticket Booking System

A full-stack Event Ticket Booking System built test-first (TDD) with a RESTful TypeScript/Express API, SQLite/libSQL persistence, and a React + Tailwind CSS single-page application.

**Live deployment:** https://encore-tickets-five.vercel.app

| Layer | Stack |
| --- | --- |
| API | Node.js 24, TypeScript, Express 5, Zod, JWT |
| Database | SQLite through libSQL: a local database file in development, a hosted [Turso](https://turso.tech) database in production |
| Web app | React 19, TypeScript, Vite, Tailwind CSS 4, React Router |
| Tests | Vitest, Supertest, Testing Library |

## Test accounts

Use these credentials on the sign-in screen (also clickable as quick-fill hints on `/login`):

| Role | Email | Password |
| --- | --- | --- |
| User | `asha@example.test` | `demo1234` |
| Admin | `admin@example.test` | `admin1234` |

You can also create a new regular account on `/register`.

## Features & Business Rules

### Visitor & User Experience
- **Authentication:** Register and sign in with scrypt-hashed passwords and JWT bearer tokens.
- **Event Discovery:** Browse upcoming events (soonest first), view event details, explore by city, category, or calendar view, save favourites, and use quick search (`Ctrl+K` / `Cmd+K`).
- **Search & Filtering:** Filter events by name, venue, category (`concert`, `conference`, `sports`, `theatre`, `other`), date range, and price range.
- **Ticket Booking:** Choose ticket quantity with live total calculation; the **Book** action is disabled for sold-out or already started events.
- **Atomic Seat Allocation:** Seat checks and deductions run inside a single database transaction so concurrent requests cannot oversell seats. Invalid ticket counts (`<= 0`, non-integers, or exceeding seats available) are rejected without modifying seat counts.
- **My Bookings & Cancellation:** View personal booking history (newest first) with unit price locked at booking time, total price, booking timestamp, and `confirmed` / `cancelled` status. Owners can cancel confirmed bookings before an event starts (restoring seats); cancelled bookings cannot be cancelled twice.

### Admin Experience
- **Event Management (`/admin`):** Create, edit, and soft-delete events, and add seats (`POST /api/events/:id/add-seats`) without overwriting concurrent bookings.
- **Unique Event Codes:** Event codes are enforced as unique (case-insensitive). Deleting a future event cancels its upcoming bookings while keeping historical records and freeing the code for reuse.
- **Role Protection:** Admin routes reject non-admin users (`403`). Public registration always assigns the `user` role.

## How to Download, Install, and Run Locally

### Prerequisites
- **Node.js 24 or newer** and **npm**
- **Git**

No external database server is required locally; SQLite runs out of the box via `libsql`.

### 1. Download (Clone) the Repository

```bash
git clone https://github.com/Pranjal240/encore-tickets.git
cd encore-tickets
```

### 2. Install & Run the Backend

```bash
cd server
npm install
```

Create your environment file from `.env.example`:

- **macOS / Linux / Git Bash:**
  ```bash
  cp .env.example .env
  ```
- **Windows PowerShell:**
  ```powershell
  Copy-Item .env.example .env
  ```

Update `server/.env` if desired (defaults are ready for local development with `ADMIN_EMAIL=admin@example.test`, `ADMIN_PASSWORD=admin1234`, and `JWT_SECRET`), then seed the database and start the API server:

```bash
npm run seed              # creates admin@example.test, asha@example.test, and 36 sample events
npm run dev               # starts API at http://localhost:4000
```

### 3. Install & Run the Frontend (in a second terminal)

```bash
cd client
npm install
npm run dev               # starts web app at http://localhost:5173 (proxies /api to :4000)
```

Open **http://localhost:5173** in your browser. Sign in with `admin@example.test` / `admin1234` to access the **Manage** tab, sign in with `asha@example.test` / `demo1234` as a regular user, or register a new account.

### 4. Production Build (Single-Origin Server)

```bash
cd client && npm run build
cd ../server && npm run build && npm start   # serves API and built React app at http://localhost:4000
```

When `NODE_ENV=production`, the server refuses to start unless `JWT_SECRET` is at least 32 characters.

## Deploying to Vercel

`vercel.json` builds both apps, serves `client/dist` as static assets, and routes `/api/*` to the Express function (`api/index.js`) in region `bom1`.

1. Connect a hosted Turso database to the Vercel project so `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` are configured.
2. Set `JWT_SECRET` (at least 32 characters) in Vercel environment variables.
3. Seed the hosted database once with `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` set in your environment, then run `npm run seed` inside `server/`. Existing accounts keep their passwords.
4. Deploy with `vercel --prod`.

## Tests & TDD Process

The backend and frontend are built following a **Red-Green-Refactor** workflow (visible in the commit history, with failing specification tests committed prior to each implementation).

```bash
cd server && npm test        # or: npm run coverage
cd client && npm test        # or: npm run coverage
```

Latest results: **[test report](docs/test-report.md)** (**96 API tests** across 5 suites, **43 UI tests** across 6 suites).

## API Reference

Every endpoint except `/api/auth/register` and `/api/auth/login` requires `Authorization: Bearer <token>`.

| Method & Path | Access | Purpose / Payload |
| --- | --- | --- |
| `POST /api/auth/register` | Anyone | Register a regular user `{ name, email, password }` |
| `POST /api/auth/login` | Anyone | Sign in `{ email, password }` -> `{ token, user }` |
| `GET /api/events` | Signed in | List upcoming events, soonest first |
| `GET /api/events/search` | Signed in | Filter by `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` |
| `POST /api/events` | Admin | Create an event |
| `PUT /api/events/:id` | Admin | Update event details |
| `DELETE /api/events/:id` | Admin | Soft-delete an event |
| `POST /api/events/:id/add-seats` | Admin | Add seats `{ seats }` |
| `POST /api/events/:id/book` | Signed in | Book tickets `{ tickets }` |
| `GET /api/bookings/me` | Signed in | View your bookings, newest first |
| `POST /api/bookings/:id/cancel` | Booking owner | Cancel an upcoming confirmed booking |

An event contains `{ code, name, venue, category, startsAt, price, seatsAvailable }` where `category` is one of `concert`, `conference`, `sports`, `theatre`, `other` and `startsAt` is ISO-8601 with a time zone. Errors are returned as `{ error, details? }` with HTTP status `400`, `401`, `403`, `404`, or `409`.

## Architecture & Project Structure

```text
api/index.js      Vercel serverless entry point wrapping the Express app
server/src
  app.ts          composition root: wires database, services, and routes via dependency injection
  config.ts       validates environment configuration
  db.ts           SQLite/libSQL schema, connection, and transaction helper
  seed.ts         idempotent seed script for admin, demo user, and sample events
  auth/           scrypt password hashing, JWT issuance/middleware, register & login
  events/         Zod validation schemas, service logic, routes
  bookings/       Zod validation schemas, transactional booking/cancellation service, routes
client/src
  pages/          landing, sign in, browse, event, calendar, saved, my bookings, admin
  components/     cards, rows, filters, pickers, search, gallery, tickets, dialogs
  session.tsx     auth state provider and authenticated fetch helper
tests/            automated test suites in both server/ and client/
```

Routes handle HTTP parsing and Zod validation, services encapsulate business rules and SQL, and `app.ts` injects the database and clock so tests run isolated in memory and can control time.

### Key Design Decisions

- **Deleting an event** soft-deletes it while preserving booking history. Bookings for future events are marked cancelled, and the event code becomes free to reuse.
- **Event codes** ignore case (`rock-1` and `ROCK-1` conflict).
- **Search** returns upcoming events by default. Specifying a `from` date reaches into the past; `to` alone does not.
- **Updating an event** accepts partial payloads and omits seat counts from the edit form so concurrent bookings are never overwritten; seats are adjusted via *Add seats*.
- **Money** is stored as integer paise to prevent floating-point rounding errors and formatted in rupees (`INR`).
- **Admins** are created only through the seed script; public registration cannot escalate roles.
- **Overselling prevention** checks availability and decrements seats atomically inside a database transaction.

### Known Limits

- Saved and recently viewed events are stored in the browser (`localStorage`), not tied to the server account.
- Event imagery uses topic-matched stock photography URLs rather than user-uploaded files.
- There is no rate limiting on sign-in, and JWT tokens remain valid until their 24-hour expiry.
- The client stores the JWT in `localStorage`.
- The synchronous `libsql` driver executes one query at a time per server instance; higher concurrency would call for the asynchronous `@libsql/client`.
