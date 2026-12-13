# Test report

Generated 2026-12-13 with `npx vitest run --coverage --reporter=verbose` in each app.

## server

```text
 RUN  v5.1.2 server
      Coverage enabled with v8

 ✓ tests/setup.test.ts > loadConfig > refuses to start in production without a strong JWT secret 21ms
 ✓ tests/setup.test.ts > loadConfig > invents a different secret each run in development rather than using a known one 10ms
 ✓ tests/setup.test.ts > loadConfig > reads the port and database path 7ms
 ✓ tests/setup.test.ts > loadConfig > uses the hosted database when one is configured 5ms
 ✓ tests/auth.test.ts > POST /api/auth/register > creates a regular user and returns a token without exposing the password 680ms
 ✓ tests/auth.test.ts > POST /api/auth/register > never lets the caller choose the admin role 296ms
 ✓ tests/setup.test.ts > seed > creates an admin who can sign in, plus upcoming sample events, only once 1040ms
 ✓ tests/auth.test.ts > POST /api/auth/register > stores a hash rather than the password 322ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > requires a token 1346ms
 ✓ tests/setup.test.ts > seed > refuses a weak admin password 38ms
 ✓ tests/events.test.ts > event endpoints require a valid token > get /api/events 1510ms
 ✓ tests/search.test.ts > GET /api/events/search > requires a token 1598ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects an email that is already registered, ignoring case 779ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects an invalid name and names the field 79ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects an invalid email and names the field 38ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects an invalid password and names the field 42ms
 ✓ tests/auth.test.ts > POST /api/auth/register > answers malformed JSON with a clear 400 89ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > records the booking and takes the seats 1380ms
 ✓ tests/events.test.ts > event endpoints require a valid token > post /api/events 1210ms
 ✓ tests/auth.test.ts > POST /api/auth/login > returns a token for the right password 570ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by name, partial and case-insensitive 1283ms
 ✓ tests/auth.test.ts > POST /api/auth/login > gives the same answer for a wrong password and an unknown email 1027ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > keeps the price paid when the ticket price changes later 1376ms
 ✓ tests/events.test.ts > event endpoints require a valid token > put /api/events/1 1218ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by venue 1372ms
 ✓ tests/events.test.ts > event endpoints require a valid token > delete /api/events/1 1300ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects 0 tickets and leaves the seats alone 1337ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by category 1433ms
 ✓ tests/events.test.ts > admin-only actions > are refused to regular users 1186ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects -1 tickets and leaves the seats alone 1072ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by minimum price 950ms
 ✓ tests/events.test.ts > POST /api/events > creates an event with every field 764ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects 1.5 tickets and leaves the seats alone 785ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by maximum price 874ms
 ✓ tests/events.test.ts > POST /api/events > rejects a duplicate event code with a clear error, ignoring case 856ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects "2" tickets and leaves the seats alone 866ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by price range, inclusive 816ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid code: "" 643ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects null tickets and leaves the seats alone 704ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by start of a date range 895ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid name: "   " 1040ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects undefined tickets and leaves the seats alone 1052ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by a date range, including the whole last day 927ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid venue: "" 578ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects more tickets than there are seats 542ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by end of a range only, still upcoming 508ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid category: "picnic" 487ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > sells the last seat once, even to simultaneous buyers 773ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by several filters together 520ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid startsAt: "next tuesday" 463ms
 ✓ tests/search.test.ts > GET /api/events/search > shows only upcoming events when no date range is given 485ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > refuses an event that has already started 458ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid price: -1 444ms
 ✓ tests/search.test.ts > GET /api/events/search > includes past events when the date range asks for them 423ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > refuses an event that starts at this very moment 417ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid price: 10.999 376ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > answers 404 for an unknown or deleted event 359ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid seatsAvailable: 2.5 336ms
 ✓ tests/search.test.ts > GET /api/events/search > treats wildcard characters literally 369ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid seatsAvailable: -5 395ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > adds seats for an admin 425ms
 ✓ tests/search.test.ts > GET /api/events/search > ignores blank filters sent by empty form fields 444ms
 ✓ tests/events.test.ts > GET /api/events > lists only upcoming events, soonest first 401ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > is refused to regular users 394ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects {"minPrice":"cheap"} with a clear error 412ms
 ✓ tests/events.test.ts > GET /api/events > compares instants, not text, across time zones 364ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects 0 seats 364ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects {"minPrice":"900","maxPrice":"100"} with a clear error 389ms
 ✓ tests/events.test.ts > PUT /api/events/:id > updates the given fields and keeps the rest 363ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects -5 seats 348ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects {"from":"2027-05-01","to":"2027-04-01"} with a clear error 372ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects 2.5 seats 344ms
 ✓ tests/events.test.ts > PUT /api/events/:id > allows an event to keep its own code 368ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects {"from":"soon"} with a clear error 391ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects "50" seats 348ms
 ✓ tests/events.test.ts > PUT /api/events/:id > rejects a code that another event already uses 360ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects {"category":"picnic"} with a clear error 393ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects undefined seats 357ms
 ✓ tests/events.test.ts > PUT /api/events/:id > rejects an empty update 355ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > answers 404 for an unknown event 316ms
 ✓ tests/events.test.ts > PUT /api/events/:id > answers 404 for event "999" 326ms
 ✓ tests/bookings.test.ts > GET /api/bookings/me > requires a token 308ms
 ✓ tests/events.test.ts > PUT /api/events/:id > answers 404 for event "abc" 320ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > removes the event and frees its code 355ms
 ✓ tests/bookings.test.ts > GET /api/bookings/me > returns only the caller's bookings, newest first 643ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > answers 404 when the event is already gone 685ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cancels the booking and returns the seats 554ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot be done twice 349ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > is refused to another user 423ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > is refused to another admin 399ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > is refused once the event has started 558ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > answers 404 for an unknown booking 623ms
 ✓ tests/bookings.test.ts > deleting an event that has bookings > cancels upcoming bookings and keeps them in the history 494ms
 ✓ tests/bookings.test.ts > deleting an event that has bookings > leaves bookings for events that already happened as confirmed 411ms

 Test Files  5 passed (5)
      Tests  94 passed (94)
   Start at  18:08:44
   Duration  25.31s (tests 74%, import 24%, transform 1%, worker 1%)

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   93.93 |    85.84 |   97.26 |   93.87 |                   
 src               |   80.76 |    72.72 |   83.33 |   80.55 |                   
  app.ts           |   91.66 |        0 |      50 |   91.66 | 20                
  config.ts        |     100 |      100 |     100 |     100 |                   
  db.ts            |     100 |       50 |     100 |     100 | 51                
  errors.ts        |   66.66 |       50 |     100 |   66.66 | 24-29             
  seed.ts          |   59.09 |    53.84 |      50 |   57.89 | 43-51             
  validate.ts      |     100 |       90 |     100 |     100 | 6                 
 src/auth          |     100 |      100 |     100 |     100 |                   
  ...middleware.ts |     100 |      100 |     100 |     100 |                   
  auth.routes.ts   |     100 |      100 |     100 |     100 |                   
  auth.schema.ts   |     100 |      100 |     100 |     100 |                   
  auth.service.ts  |     100 |      100 |     100 |     100 |                   
  password.ts      |     100 |      100 |     100 |     100 |                   
 src/bookings      |     100 |    94.44 |     100 |     100 |                   
  ...ing.routes.ts |     100 |      100 |     100 |     100 |                   
  ...ing.schema.ts |     100 |      100 |     100 |     100 |                   
  ...ng.service.ts |     100 |    94.44 |     100 |     100 | 78                
 src/events        |   98.86 |    92.85 |     100 |   98.78 |                   
  event.routes.ts  |     100 |      100 |     100 |     100 |                   
  event.schema.ts  |     100 |     87.5 |     100 |     100 | 48                
  event.service.ts |      98 |       95 |     100 |   97.77 | 38                
-------------------|---------|----------|---------|---------|-------------------
```

## client

```text
 RUN  v5.1.2 client
      Coverage enabled with v8

 ✓ tests/auth.test.tsx > signing in and registering > sends visitors without a session to the sign-in form 788ms
 ✓ tests/bookings.test.tsx > My Bookings > offers cancel only on bookings that can still be cancelled 971ms
 ✓ tests/landing.test.tsx > landing page > introduces the product to visitors without asking them to sign in 988ms
 ✓ tests/admin.test.tsx > admin area > is hidden from regular users 1178ms
 ✓ tests/events.test.tsx > events page > disables booking for sold-out and started events 1373ms
 ✓ tests/landing.test.tsx > landing page > leads to sign-up from its main button 770ms
 ✓ tests/landing.test.tsx > landing page > can be reached again from the sign-in form 545ms
 ✓ tests/bookings.test.tsx > My Bookings > asks before cancelling, then refreshes the list 1486ms
 ✓ tests/bookings.test.tsx > My Bookings > says so when there are no bookings yet 227ms
 ✓ tests/auth.test.tsx > signing in and registering > registers and lands on the events page 2387ms
 ✓ tests/events.test.tsx > events page > books the chosen number of tickets and shows the total first 1843ms
 ✓ tests/events.test.tsx > events page > will not submit "0" tickets 481ms
 ✓ tests/auth.test.tsx > signing in and registering > shows the server's reason when signing in fails 722ms
 ✓ tests/auth.test.tsx > signing in and registering > returns to sign-in when the session has expired 259ms
 ✓ tests/events.test.tsx > events page > will not submit "21" tickets 518ms
 ✓ tests/admin.test.tsx > admin area > creates an event 3137ms
 ✓ tests/auth.test.tsx > password field > can be revealed and hidden again 174ms
 ✓ tests/events.test.tsx > events page > will not submit "1.5" tickets 443ms
 ✓ tests/admin.test.tsx > admin area > edits an event without overwriting the live seat count 600ms
 ✓ tests/events.test.tsx > events page > will not submit "" tickets 299ms
 ✓ tests/admin.test.tsx > admin area > shows why an event could not be saved 351ms
 ✓ tests/events.test.tsx > events page > keeps the dialog open and explains when the server refuses 383ms
 ✓ tests/admin.test.tsx > admin area > adds seats 441ms
 ✓ tests/admin.test.tsx > admin area > deletes an event only after confirmation 371ms
 ✓ tests/events.test.tsx > events page > searches with the chosen filters 934ms
 ✓ tests/events.test.tsx > events page > offers a retry when events cannot be loaded 173ms

 Test Files  5 passed (5)
      Tests  26 passed (26)
   Start at  18:09:07
   Duration  19.37s (environment 43%, tests 27%, import 11%, transform 4%, worker 1%)

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   93.63 |    91.84 |   93.13 |    95.7 |                   
 src               |   94.44 |    91.17 |   93.54 |    97.4 |                   
  App.tsx          |     100 |      100 |     100 |     100 |                   
  api.ts           |   88.23 |     92.3 |   66.66 |    92.3 | 28                
  format.ts        |     100 |       50 |     100 |     100 | 8                 
  hooks.ts         |   96.66 |      100 |   93.33 |     100 |                   
  index.css        |       0 |        0 |       0 |       0 |                   
  session.tsx      |   92.85 |    88.88 |     100 |   96.15 | 24                
  types.ts         |     100 |      100 |     100 |     100 |                   
 src/components    |   92.98 |     92.1 |   94.44 |   94.44 |                   
  ...atsDialog.tsx |   86.66 |      100 |     100 |   86.66 | 34-35             
  BookDialog.tsx   |      92 |    81.81 |   83.33 |   95.83 | 59                
  Brand.tsx        |     100 |      100 |     100 |     100 |                   
  Button.tsx       |     100 |      100 |     100 |     100 |                   
  ...irmDialog.tsx |      80 |      100 |     100 |      80 | 32-33             
  EventCard.tsx    |      90 |       90 |     100 |     100 | 7                 
  ...ormDialog.tsx |     100 |      100 |     100 |     100 |                   
  Field.tsx        |     100 |      100 |     100 |     100 |                   
  FormError.tsx    |     100 |      100 |     100 |     100 |                   
  Layout.tsx       |     100 |      100 |     100 |     100 |                   
  Modal.tsx        |      90 |       25 |      80 |   88.88 | 27                
  PageTitle.tsx    |     100 |      100 |     100 |     100 |                   
  States.tsx       |     100 |      100 |     100 |     100 |                   
 src/pages         |   93.67 |    91.89 |   91.42 |   95.77 |                   
  AdminPage.tsx    |     100 |    85.71 |     100 |     100 | 41,45             
  AuthPage.tsx     |   92.85 |      100 |   66.66 |   92.85 | 85                
  BookingsPage.tsx |     100 |       95 |     100 |     100 | 31                
  EventsPage.tsx   |   84.61 |    83.33 |   81.81 |      90 | 45,69             
  LandingPage.tsx  |     100 |      100 |     100 |     100 |                   
-------------------|---------|----------|---------|---------|-------------------
```
