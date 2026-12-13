# Test report

Generated 2026-12-13 with `npx vitest run --coverage --reporter=verbose` in each app.

## server

```text
 RUN  v5.1.2 server
      Coverage enabled with v8

 ✓ tests/setup.test.ts > loadConfig > refuses to start in production without a strong JWT secret 16ms
 ✓ tests/setup.test.ts > loadConfig > invents a different secret each run in development rather than using a known one 6ms
 ✓ tests/setup.test.ts > loadConfig > reads the port and database path 4ms
 ✓ tests/setup.test.ts > loadConfig > uses the hosted database when one is configured 3ms
 ✓ tests/auth.test.ts > POST /api/auth/register > creates a regular user and returns a token without exposing the password 381ms
 ✓ tests/auth.test.ts > POST /api/auth/register > never lets the caller choose the admin role 155ms
 ✓ tests/setup.test.ts > seed > creates an admin who can sign in, plus upcoming sample events, only once 658ms
 ✓ tests/auth.test.ts > POST /api/auth/register > stores a hash rather than the password 133ms
 ✓ tests/events.test.ts > event endpoints require a valid token > get /api/events 748ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > requires a token 772ms
 ✓ tests/search.test.ts > GET /api/events/search > requires a token 816ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects an email that is already registered, ignoring case 305ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects an invalid name and names the field 16ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects an invalid email and names the field 20ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects an invalid password and names the field 17ms
 ✓ tests/auth.test.ts > POST /api/auth/register > answers malformed JSON with a clear 400 34ms
 ✓ tests/setup.test.ts > seed > creates the demo user the sign-in page offers 453ms
 ✓ tests/setup.test.ts > seed > refuses a weak admin password 13ms
 ✓ tests/events.test.ts > event endpoints require a valid token > post /api/events 617ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > records the booking and takes the seats 646ms
 ✓ tests/auth.test.ts > POST /api/auth/login > returns a token for the right password 356ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by name, partial and case-insensitive 646ms
 ✓ tests/setup.test.ts > accounts > can still sign in after the server restarts 415ms
 ✓ tests/auth.test.ts > POST /api/auth/login > gives the same answer for a wrong password and an unknown email 358ms
 ✓ tests/events.test.ts > event endpoints require a valid token > put /api/events/1 463ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > keeps the price paid when the ticket price changes later 473ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by venue 453ms
 ✓ tests/events.test.ts > event endpoints require a valid token > delete /api/events/1 344ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects 0 tickets and leaves the seats alone 338ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by category 337ms
 ✓ tests/events.test.ts > admin-only actions > are refused to regular users 383ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects -1 tickets and leaves the seats alone 353ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by minimum price 392ms
 ✓ tests/events.test.ts > POST /api/events > creates an event with every field 339ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects 1.5 tickets and leaves the seats alone 336ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by maximum price 344ms
 ✓ tests/events.test.ts > POST /api/events > rejects a duplicate event code with a clear error, ignoring case 323ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects "2" tickets and leaves the seats alone 306ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by price range, inclusive 319ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid code: "" 272ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects null tickets and leaves the seats alone 285ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by start of a date range 285ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid name: "   " 234ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects undefined tickets and leaves the seats alone 243ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by a date range, including the whole last day 268ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid venue: "" 277ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects more tickets than there are seats 279ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by end of a range only, still upcoming 272ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid category: "picnic" 251ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > sells the last seat once, even to simultaneous buyers 382ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by several filters together 266ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid startsAt: "next tuesday" 300ms
 ✓ tests/search.test.ts > GET /api/events/search > shows only upcoming events when no date range is given 364ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > refuses an event that has already started 372ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid price: -1 473ms
 ✓ tests/search.test.ts > GET /api/events/search > includes past events when the date range asks for them 437ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > refuses an event that starts at this very moment 489ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid price: 10.999 310ms
 ✓ tests/search.test.ts > GET /api/events/search > treats wildcard characters literally 366ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > answers 404 for an unknown or deleted event 326ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid seatsAvailable: 2.5 293ms
 ✓ tests/search.test.ts > GET /api/events/search > ignores blank filters sent by empty form fields 251ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > adds seats for an admin 221ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid seatsAvailable: -5 223ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > is refused to regular users 172ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects {"minPrice":"cheap"} with a clear error 175ms
 ✓ tests/events.test.ts > GET /api/events > lists only upcoming events, soonest first 183ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects 0 seats 171ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects {"minPrice":"900","maxPrice":"100"} with a clear error 179ms
 ✓ tests/events.test.ts > GET /api/events > compares instants, not text, across time zones 181ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects -5 seats 174ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects {"from":"2027-05-01","to":"2027-04-01"} with a clear error 184ms
 ✓ tests/events.test.ts > PUT /api/events/:id > updates the given fields and keeps the rest 186ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects 2.5 seats 175ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects {"from":"soon"} with a clear error 188ms
 ✓ tests/events.test.ts > PUT /api/events/:id > allows an event to keep its own code 182ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects {"category":"picnic"} with a clear error 188ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects "50" seats 184ms
 ✓ tests/events.test.ts > PUT /api/events/:id > rejects a code that another event already uses 183ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects undefined seats 158ms
 ✓ tests/events.test.ts > PUT /api/events/:id > rejects an empty update 152ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > answers 404 for an unknown event 149ms
 ✓ tests/events.test.ts > PUT /api/events/:id > answers 404 for event "999" 145ms
 ✓ tests/bookings.test.ts > GET /api/bookings/me > requires a token 148ms
 ✓ tests/events.test.ts > PUT /api/events/:id > answers 404 for event "abc" 152ms
 ✓ tests/bookings.test.ts > GET /api/bookings/me > returns only the caller's bookings, newest first 244ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > removes the event and frees its code 163ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > answers 404 when the event is already gone 155ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cancels the booking and returns the seats 150ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot be done twice 144ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > is refused to another user 210ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > is refused to another admin 206ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > is refused once the event has started 140ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > answers 404 for an unknown booking 140ms
 ✓ tests/bookings.test.ts > deleting an event that has bookings > cancels upcoming bookings and keeps them in the history 142ms
 ✓ tests/bookings.test.ts > deleting an event that has bookings > leaves bookings for events that already happened as confirmed 144ms

 Test Files  5 passed (5)
      Tests  96 passed (96)
   Start at  20:40:32
   Duration  11.47s (tests 71%, import 26%, transform 2%, worker 1%)

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------|---------|----------|---------|---------|-------------------
All files          |   93.98 |    85.84 |   97.26 |   93.92 |
 src               |   81.25 |    72.72 |   83.33 |   81.08 |
  app.ts           |   91.66 |        0 |      50 |   91.66 | 20
  db.ts            |     100 |       50 |     100 |     100 | 51
  errors.ts        |   66.66 |       50 |     100 |   66.66 | 24-29
  seed.ts          |    62.5 |    53.84 |      50 |    61.9 | 76-84
  validate.ts      |     100 |       90 |     100 |     100 | 6
 src/bookings      |     100 |    94.44 |     100 |     100 |
  ...ng.service.ts |     100 |    94.44 |     100 |     100 | 78
 src/events        |   98.86 |    92.85 |     100 |   98.78 |
  event.schema.ts  |     100 |     87.5 |     100 |     100 | 48
  event.service.ts |      98 |       95 |     100 |   97.77 | 38
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 93.98% ( 250/266 )
Branches     : 85.84% ( 91/106 )
Functions    : 97.26% ( 71/73 )
Lines        : 93.92% ( 232/247 )
================================================================================
```

## client

```text
 RUN  v5.1.2 client
      Coverage enabled with v8

 ✓ tests/auth.test.tsx > signing in and registering > sends visitors without a session to the sign-in form 288ms
 ✓ tests/bookings.test.tsx > My Bookings > offers cancel only on bookings that can still be cancelled 401ms
 ✓ tests/landing.test.tsx > landing page > introduces the product to visitors without asking them to sign in 541ms
 ✓ tests/events.test.tsx > events page > disables booking for sold-out and started events 672ms
 ✓ tests/admin.test.tsx > admin area > is hidden from regular users 661ms
 ✓ tests/landing.test.tsx > landing page > leads to sign-up from its main button 325ms
 ✓ tests/bookings.test.tsx > My Bookings > asks before cancelling, then refreshes the list 473ms
 ✓ tests/bookings.test.tsx > My Bookings > says so when there are no bookings yet 55ms
 ✓ tests/landing.test.tsx > landing page > can be reached again from the sign-in form 142ms
 ✓ tests/features.test.tsx > saved events > keeps a hearted event on the Saved page until it is un-hearted 1234ms
 ✓ tests/auth.test.tsx > signing in and registering > registers and lands on the events page 1015ms
 ✓ tests/auth.test.tsx > signing in and registering > fills in a demo account and signs in with it 228ms
 ✓ tests/events.test.tsx > events page > books the chosen number of tickets and shows the total first 963ms
 ✓ tests/events.test.tsx > events page > will not submit "0" tickets 399ms
 ✓ tests/features.test.tsx > city > narrows the page to the city chosen in the header, and remembers it 845ms
 ✓ tests/admin.test.tsx > admin area > creates an event 1504ms
 ✓ tests/auth.test.tsx > signing in and registering > shows the server's reason when signing in fails 647ms
stderr | tests/features.test.tsx > search from anywhere > opens with Ctrl K and goes to the first match on Enter
Encountered two children with the same key, `2`. Keys should be unique so that components maintain their identity across updates. Non-unique keys may cause children to be duplicated and/or omitted — the behavior is unsupported and could change in a future version.
Encountered two children with the same key, `2`. Keys should be unique so that components maintain their identity across updates. Non-unique keys may cause children to be duplicated and/or omitted — the behavior is unsupported and could change in a future version.

stderr | tests/features.test.tsx > search from anywhere > opens with Ctrl K and goes to the first match on Enter
Encountered two children with the same key, `2`. Keys should be unique so that components maintain their identity across updates. Non-unique keys may cause children to be duplicated and/or omitted — the behavior is unsupported and could change in a future version.

 ✓ tests/auth.test.tsx > signing in and registering > returns to sign-in when the session has expired 155ms
 ✓ tests/events.test.tsx > events page > will not submit "21" tickets 360ms
 ✓ tests/auth.test.tsx > password field > can be revealed and hidden again 141ms
 ✓ tests/features.test.tsx > search from anywhere > opens with Ctrl K and goes to the first match on Enter 333ms
 ✓ tests/features.test.tsx > calendar > lists what is on for the picked day 139ms
 ✓ tests/admin.test.tsx > admin area > edits an event without overwriting the live seat count 464ms
 ✓ tests/features.test.tsx > tickets > shows a ticket with its reference 125ms
 ✓ tests/events.test.tsx > events page > will not submit "1.5" tickets 374ms
 ✓ tests/admin.test.tsx > admin area > shows why an event could not be saved 208ms
 ✓ tests/features.test.tsx > admin > finds an event and starts a copy of it with a blank code 286ms
 ✓ tests/features.test.tsx > artwork > matches the picture to what the event is 1ms
 ✓ tests/features.test.tsx > artwork > gives neighbouring events different pictures, and a gallery without the poster 3ms
 ✓ tests/features.test.tsx > artwork > never lists a photo twice within a pool 0ms
 ✓ tests/features.test.tsx > calendar file > writes UTC times and escapes the text 1ms
 ✓ tests/events.test.tsx > events page > will not submit "" tickets 252ms
 ✓ tests/admin.test.tsx > admin area > adds seats 283ms
 ✓ tests/admin.test.tsx > admin area > deletes an event only after confirmation 188ms
 ✓ tests/events.test.tsx > events page > keeps the dialog open and explains when the server refuses 263ms
 ✓ tests/events.test.tsx > events page > searches with the chosen filters 1083ms
stderr | tests/events.test.tsx > browsing > opens the event page from a card and can book there
Encountered two children with the same key, `1`. Keys should be unique so that components maintain their identity across updates. Non-unique keys may cause children to be duplicated and/or omitted — the behavior is unsupported and could change in a future version.
Encountered two children with the same key, `1`. Keys should be unique so that components maintain their identity across updates. Non-unique keys may cause children to be duplicated and/or omitted — the behavior is unsupported and could change in a future version.

 ✓ tests/events.test.tsx > events page > offers a retry when events cannot be loaded 178ms
stderr | tests/events.test.tsx > browsing > opens the event page from a card and can book there
Encountered two children with the same key, `1`. Keys should be unique so that components maintain their identity across updates. Non-unique keys may cause children to be duplicated and/or omitted — the behavior is unsupported and could change in a future version.

stderr | tests/events.test.tsx > browsing > opens the event page from a card and can book there
Encountered two children with the same key, `1`. Keys should be unique so that components maintain their identity across updates. Non-unique keys may cause children to be duplicated and/or omitted — the behavior is unsupported and could change in a future version.

 ✓ tests/events.test.tsx > browsing > opens the event page from a card and can book there 273ms
 ✓ tests/events.test.tsx > browsing > says so when the event does not exist 31ms
 ✓ tests/events.test.tsx > browsing > filters in one tap with the price chips, and clears again 970ms
 ✓ tests/events.test.tsx > browsing > works out "this weekend" on a Wednesday 0ms
 ✓ tests/events.test.tsx > browsing > works out "this weekend" on a Saturday 0ms
 ✓ tests/events.test.tsx > browsing > works out "this weekend" on a Sunday 0ms

 Test Files  6 passed (6)
      Tests  43 passed (43)
   Start at  20:40:46
   Duration  10.10s (tests 43%, environment 36%, import 11%, setup 7%, transform 2%, worker 1%)

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------|---------|----------|---------|---------|-------------------
All files          |   87.35 |    85.42 |   80.99 |   90.26 |
 src               |    92.5 |    92.53 |    94.8 |   94.93 |
  api.ts           |   88.23 |      100 |   66.66 |    92.3 | 28
  art.ts           |     100 |    85.71 |     100 |     100 | 76
  filters.ts       |   93.33 |    84.61 |     100 |     100 | 38-39
  hooks.ts         |   94.87 |    91.66 |   94.11 |     100 | 20
  ics.ts           |   54.54 |      100 |      75 |   44.44 | 29-33
  session.tsx      |   93.33 |    88.88 |     100 |   96.42 | 26
  store.ts         |   93.54 |      100 |   93.33 |   95.83 | 17
 src/components    |   84.86 |    79.89 |   75.91 |   88.27 |
  ...atsDialog.tsx |   86.66 |      100 |     100 |   86.66 | 34-35
  BookDialog.tsx   |      90 |       80 |   77.77 |    93.1 | 86,113
  ...oryPicker.tsx |   82.35 |       75 |   77.77 |     100 | 22-40
  CityCards.tsx    |     100 |    66.66 |     100 |     100 | 25-37
  CityPicker.tsx   |   77.77 |      100 |   66.66 |   77.77 | 12,38
  ...irmDialog.tsx |      80 |      100 |     100 |      80 | 32-33
  CountUp.tsx      |   93.33 |       60 |     100 |     100 | 8-14
  EventCard.tsx    |     100 |       75 |     100 |     100 | 17,64-71
  FilterBar.tsx    |   77.77 |    57.14 |   69.23 |   86.66 | 55-71
  Gallery.tsx      |   28.57 |     8.33 |   22.22 |      40 | 22-54
  Modal.tsx        |      90 |       40 |      80 |   88.88 | 29
  Poster.tsx       |      50 |      100 |      50 |      50 | 10
  Rail.tsx         |   55.55 |       75 |      50 |   55.55 | 19-21,37
  ...chPalette.tsx |   88.88 |    84.61 |   83.33 |      92 | 86-94
  Spotlight.tsx    |      60 |      100 |   38.46 |    62.5 | 24-27,35,67
  TicketDialog.tsx |   77.77 |      100 |      60 |      75 | 46-49
 src/pages         |   86.34 |     88.2 |   78.12 |   89.45 |
  AdminPage.tsx    |   96.42 |    76.92 |   94.44 |     100 | 32,70,74-94
  AuthPage.tsx     |   88.57 |    95.83 |   76.92 |   96.55 | 141
  BookingsPage.tsx |      90 |     92.5 |   80.95 |   91.89 | 61,119,198
  CalendarPage.tsx |      80 |    79.16 |   56.25 |      90 | 50-54,80
  EventPage.tsx    |      75 |    81.81 |   72.22 |   74.41 | 40-50,145-148,220
  EventsPage.tsx   |    87.5 |    97.67 |      75 |   88.37 | 22-23,79,112,133
  SavedPage.tsx    |   81.81 |       70 |   66.66 |   77.77 | 40-46
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 87.35% ( 677/775 )
Branches     : 85.42% ( 381/446 )
Functions    : 80.99% ( 277/342 )
Lines        : 90.26% ( 603/668 )
================================================================================
```
