# Encore: Event Ticket Booking System

A full-stack ticket booking app built test-first. Visitors register, search upcoming events, book and
cancel tickets. Administrators create, edit and delete events and add seats.

| Layer | Stack |
| --- | --- |
| API | Node 24, TypeScript, Express 5, Zod, JWT |
| Database | SQLite through libSQL: a file on disk locally, a hosted [Turso](https://turso.tech) database when deployed |
| Web app | React 19, TypeScript, Vite, Tailwind CSS 4, React Router |
| Tests | Vitest, Supertest, Testing Library |

## Test accounts

Use these credentials on the sign-in screen (also shown as a hint on `/login`):

| Role | Email | Password |
| --- | --- | --- |
| User | `asha@example.test` | `demo1234` |
| Admin | `admin@example.test` | `change-me-please` |

You can also register a new regular account on `/register`.

## Run it locally

You need **Node.js 24 or newer**. No database server is required.

### 1. Backend

```bash
cd server
npm install
cp .env.example .env      # then set ADMIN_EMAIL, ADMIN_PASSWORD and JWT_SECRET
npm run seed              # creates the admin account and sample events
npm run dev               # http://localhost:4000
```

### 2. Frontend (in a second terminal)

```bash
cd client
npm install
npm run dev               # http://localhost:5173, proxies /api to the backend
```

Sign in with `admin@example.test` / `change-me-please` (from `server/.env`) to see the **Manage** tab,
sign in with `asha@example.test` / `demo1234` as a regular user, or register a new account.

### Production build

```bash
cd client && npm run build
cd ../server && npm run build && npm start   # API and web app on http://localhost:4000
```

With `NODE_ENV=production` the server refuses to start unless `JWT_SECRET` is at least 32 characters.

## Deploying to Vercel

`vercel.json` builds both apps, serves the web app as static files and runs the API as one function
(`api/index.js`) in Mumbai, next to the database.

1. Add the Turso integration to the Vercel project. It sets `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`.
2. Set `JWT_SECRET` (at least 32 characters) in the project's environment variables.
3. Seed the hosted database once: put the two Turso values and your admin email and password in
   `server/.env`, then run `npm run seed` in `server/`.
4. Deploy with `vercel --prod`.

## Tests

```bash
cd server && npm test        # or: npm run coverage
cd client && npm test
```

Latest results: **[test report](docs/test-report.md)** (94 API tests, 26 UI tests).

## API

Every endpoint except register and login needs `Authorization: Bearer <token>`.

| Method and path | Who | Purpose |
| --- | --- | --- |
| `POST /api/auth/register` | anyone | `{ name, email, password }` |
| `POST /api/auth/login` | anyone | `{ email, password }` |
| `GET /api/events` | signed in | Upcoming events, soonest first |
| `GET /api/events/search` | signed in | `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` |
| `POST /api/events` | admin | Create an event |
| `PUT /api/events/:id` | admin | Change any of the event's fields |
| `DELETE /api/events/:id` | admin | Delete an event |
| `POST /api/events/:id/add-seats` | admin | `{ seats }` |
| `POST /api/events/:id/book` | signed in | `{ tickets }` |
| `GET /api/bookings/me` | signed in | Your bookings, newest first |
| `POST /api/bookings/:id/cancel` | booking owner | Cancel a booking |

An event is `{ code, name, venue, category, startsAt, price, seatsAvailable }`. `category` is one of
`concert`, `conference`, `sports`, `theatre`, `other`; `startsAt` is ISO-8601 with a time zone.
Errors come back as `{ error, details? }` with a status of 400, 401, 403, 404 or 409.

## How it is put together

```text
server/src
  app.ts          wires database, services and routes (dependencies are injected)
  auth/           password hashing, tokens, middleware, register and login
  events/         schema, service, routes
  bookings/       schema, service, routes
client/src
  pages/          landing, sign in, events, my bookings, admin
  components/     event cards, dialogs, buttons, skeletons
  session.tsx     who is signed in, and the authenticated request helper
tests/            in each app
```

Routes parse and validate input, services hold the business rules and SQL, and `app.ts` passes the
database and clock in, so tests run against a private database and can move time.

### Decisions

- **Deleting an event** hides it but keeps booking history. Bookings for a future date are marked
  cancelled, and the event code becomes free to reuse.
- **Event codes** ignore case (`rock-1` and `ROCK-1` clash).
- **Search** returns upcoming events. A `from` date reaches into the past; `to` alone does not.
- **Updating an event** accepts a partial body. The edit form never sends the seat count, so it cannot
  overwrite seats sold while the form was open; use *Add seats* instead.
- **Money** is stored as whole paise to avoid rounding errors, and shown in rupees.
- **Admins** are created by the seed script only. Registration can never choose a role.
- **Overselling** is prevented by checking and taking seats in one database transaction.

### Known limits

- No rate limiting on sign-in, and tokens cannot be revoked before they expire (24 hours).
- The web app keeps the token in `localStorage`, which any injected script could read.
- The database client is synchronous, so one server instance handles one query at a time. Fine for
  this scale; heavy traffic would call for the asynchronous libSQL client.
