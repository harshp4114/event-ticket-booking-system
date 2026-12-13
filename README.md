# Event Ticket Booking System

A full-stack web app for booking tickets to live gigs (concerts, comedy and club nights) in Indian cities. Fans browse upcoming events, search and filter them, book tickets and manage their bookings. Admins run the events: they add events, add seats and delete events.

The backend is a REST API built test-first (Node.js, Express, Prisma, PostgreSQL). The frontend is a responsive React app styled with Tailwind CSS, made to work as well on a phone as on a desktop.

![Events page](docs/screenshots/events.png)

## Contents

- [Features](#features)
- [Business rules](#business-rules)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Running it locally](#running-it-locally)
- [Running the tests](#running-the-tests)
- [API reference](#api-reference)
- [Screenshots](#screenshots)
- [My AI Usage](#my-ai-usage)

## Features

**For fans**

- Register and log in (JWT login, passwords hashed with bcrypt).
- Browse upcoming events: the soonest event is billed big at the top, like a festival poster, and the rest follow below.
- Search as you type by event name and venue, and filter by a date range; no search button needed.
- See seats left on every event, with "Filling fast" and "Sold out" states.
- Book tickets with a counter (− / +, or type a number) from 1 up to the seats left.
- My bookings: upcoming bookings first, then past and cancelled ones, each with ticket count, total price in ₹ and booking date.
- Cancel a booking before the event starts; its seats go back on sale.

**For admins**

- An admin panel (shown only to admins) listing upcoming events with seats left.
- Add events, add more seats to an event, and delete events.
- Admins see the events list but can't book tickets or see a bookings page.

## Business rules

These are enforced by the backend, so they hold no matter which client calls the API.

| Rule | How it works |
|---|---|
| No overbooking | Booking locks the event's row, adds up confirmed tickets and only saves if the new booking fits, so two people can't both take the last seats. |
| Ticket count | A whole number from 1 to the seats left. |
| Price at booking time | Each booking stores its total price (price × tickets) when it is made; later price changes don't touch it. |
| Past events | Events whose date has passed drop off the events list and can't be booked. |
| Cancelling | Only the person who booked can cancel, only once, and only before the event starts. Cancelling marks the booking `cancelled` (it is kept as a record) and frees its seats. |
| Deleting an event | A soft delete: the event is hidden everywhere, and its bookings stay in users' lists marked "Event cancelled". |
| Event details are fixed | Once added, an event's name, venue, date and price can't be edited; admins can only add seats. |
| Roles | Every event page and action needs a login. Adding events, adding seats and deleting are admin-only; booking is fans-only. |
| Login rate limit | 20 login attempts per address per hour, to slow down password guessing. |
| Emails | Checked for format and stored in lowercase, so `Asha@Example.com` and `asha@example.com` are the same account. |

## Tech stack

| Part | Tools |
|---|---|
| Backend | Node.js 24, Express 5, Prisma 7 with the `pg` driver adapter, PostgreSQL (local 17, or hosted on Neon), bcrypt, jsonwebtoken, express-rate-limit |
| Backend tests | Jest 30 and Supertest, against a separate test database |
| Frontend | React 19, React Router 8, Vite 8, Tailwind CSS 4, self-hosted Archivo variable font |
| Frontend tests | Vitest 5 with React Testing Library and jsdom |

The backend and frontend are both plain JavaScript (no TypeScript).

## Project structure

```
event-ticket-booking-system/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # User, Event, Booking models
│   │   ├── migrations/        # database migrations
│   │   └── seed.js            # creates the admin account from .env
│   ├── src/
│   │   ├── app.js             # all routes
│   │   ├── auth.js            # requireLogin / requireAdmin (JWT checks)
│   │   ├── seat-booking.js    # locked seat check + booking
│   │   ├── booking-cancel.js  # cancel rules
│   │   ├── seats-left.js      # seats left per event
│   │   ├── event-input.js     # new event validation
│   │   ├── event-search.js    # search filters
│   │   ├── email.js           # email format + lowercase
│   │   └── cors.js            # which frontend sites may call the api
│   ├── tests/                 # Jest + Supertest tests
│   ├── .env.test              # test database settings (committed)
│   └── .env                   # your local settings (not committed)
├── frontend/
│   ├── src/
│   │   ├── pages/             # events, my bookings, admin, login/register
│   │   ├── components/        # BookPanel (ticket counter), BookingCard, Layout
│   │   ├── auth.jsx           # login state (React context)
│   │   ├── api.js             # API client (backend address from VITE_API_URL)
│   │   └── rules.js           # Book and Cancel button rules
│   └── .env.example           # VITE_API_URL: which backend to use
├── docs/screenshots/
├── DESIGN.md                  # the design system
└── PRODUCT.md                 # product brief
```

## Running it locally

### What you need

- **Node.js 22 or newer** (built and tested on 24). The backend uses Node's built-in `--env-file`, `--watch` and `process.loadEnvFile`.
- **PostgreSQL 15 or newer** (built and tested on 17), running on `localhost:5432`. The tests always need it.
- **For the app's own database, either** that same local PostgreSQL **or** a free hosted [Neon](https://neon.tech) Postgres database (tested on Neon's Postgres 18). See [Option B](#option-b-neon-hosted-postgresql).

### 1. Get the code

```bash
git clone https://github.com/harshp4114/event-ticket-booking-system.git
cd event-ticket-booking-system
```

### 2. Create the databases

The app needs one database and the tests need another. Keep them apart: the tests wipe their tables before every test.

**Test database (always local):**

```bash
createdb ticketing_test
```

**App database: pick one.**

#### Option A: local PostgreSQL

```bash
createdb ticketing_dev
```

Its `DATABASE_URL` (used in the next step) is `postgresql://<db-user>@localhost:5432/ticketing_dev`. Replace `<db-user>` with your PostgreSQL user, and add `:password` after it if your user has one.

#### Option B: Neon (hosted PostgreSQL)

1. Sign up at [neon.tech](https://neon.tech) and create a project. Pick a region near your users (this project uses AWS Singapore, `ap-southeast-1`).
2. Open the project's **Connect** dialog. Keep the database `neondb`, the role `neondb_owner` and **Connection pooling** on, then copy the connection string. It looks like:
   ```
   postgresql://neondb_owner:<password>@ep-xxxx-pooler.<region>.aws.neon.tech/neondb?sslmode=require&channel_binding=require
   ```
3. Use that whole string as `DATABASE_URL` in the next step. Use **Show password** in the dialog to copy it with the real password.

Things to know with Neon:

- **The pooled connection works for both the app and `prisma migrate deploy`.** If migrations ever fail through the pooler, run them once on Neon's direct connection: the same URL with `-pooler` removed from the host.
- **Don't develop against your production data.** Neon names the default branch `production`. For local work, create a separate **branch** in Neon (for example `development`) and use that branch's connection string.
- **Keep the URL secret.** It contains the database password. `backend/.env` is in `.gitignore`; never commit it or paste the URL into issues or chat.
- **Optional:** the database driver warns that `sslmode=require` will mean something weaker in its next major version. Change it to `sslmode=verify-full` to keep today's behaviour (encrypted, with the certificate checked) and silence the warning.
- **The tests never use Neon.** They read `backend/.env.test`, which points at the local `ticketing_test`. Don't point `.env.test` at Neon: the tests empty every table before each test.

### 3. Set up the backend

```bash
cd backend
npm install          # also generates the Prisma client
```

Create `backend/.env`:

```bash
# Option A (local) or Option B (Neon connection string) from step 2
DATABASE_URL="postgresql://<db-user>@localhost:5432/ticketing_dev"
PORT=3000
JWT_SECRET="<a long random string>"

# admin account created by npm run db:seed
ADMIN_NAME="Admin"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="<choose a password>"

# frontend sites allowed to call this api, comma separated; replaces the built-in list
# (built-in: http://localhost:5173 and https://event-ticket-booking-system-1-ydna.onrender.com)
# CORS_ORIGINS="http://localhost:5173,https://<your-frontend-site>"
```

- Make a random `JWT_SECRET` with:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```
- `backend/.env.test` is committed and points at `ticketing_test` as the user `harsh`. Change the user in its `DATABASE_URL` to yours.

Create the tables, add the admin account, and start the API:

```bash
npx prisma migrate deploy   # creates the tables in your app database (local or Neon)
npm run db:seed             # creates (or updates) the admin from .env
npm run dev                 # API on http://localhost:3000, restarts on file changes
```

Check it's up: `curl http://localhost:3000/health` should print `{"ok":true}`.

`npm run db:seed` is safe to run again: it updates the same admin with whatever is in `.env`.

### 4. Set up the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev                 # app on http://localhost:5173
```

**Which backend the frontend talks to** is set by `VITE_API_URL` in `frontend/.env` (copy `frontend/.env.example`):

| `VITE_API_URL` | Requests go to |
|---|---|
| not set, or empty | the local backend, `http://localhost:3000` |
| `https://event-ticket-booking-system-jcys.onrender.com` | the hosted backend on Render |

- Vite reads `frontend/.env` when the dev server starts or the app is built. After changing it, restart `npm run dev`, or rebuild for production.
- The frontend runs on a different site from the backend, so the backend has to allow it. `CORS_ORIGINS` in the backend's environment lists the allowed sites. Allowed by default: the local dev site, `http://localhost:5173`, and the hosted frontend, `https://event-ticket-booking-system-1-ydna.onrender.com`. Setting `CORS_ORIGINS` replaces that list.
- When you host the frontend somewhere, set `VITE_API_URL` in that host's build settings, and add the frontend's own address to the hosted backend's `CORS_ORIGINS`.
- **On Render's free plan the backend sleeps when idle.** The first request after a while can take up to a minute while it wakes up.

### 5. Use the app

- Open http://localhost:5173 and **create an account** to book as a fan.
- **Log in with the admin email and password from your `.env`** to see the admin panel and add the first events.

A fresh database has no events, so log in as the admin first and add a few.

### Other scripts

| Where | Command | What it does |
|---|---|---|
| backend | `npm run db:migrate` | Creates a new migration after a schema change (development only) |
| frontend | `npm run build` | Production build into `frontend/dist` |
| frontend | `npm run preview` | Serves the production build |
| frontend | `npm run lint` | Lints with oxlint |

## Running the tests

```bash
cd backend && npm test      # 91 tests
cd frontend && npm test     # 21 tests
```

- **Backend:** the tests always use the local `ticketing_test` from `.env.test`, even when the app runs on Neon. Before the run, they bring `ticketing_test` up to date with the migrations; before each test, they empty every table. They refuse to run against a database whose name doesn't contain `_test`, so they can't wipe your dev data by mistake. Test files run one at a time because they share the one test database.
- **Frontend:** component and page tests run in jsdom with a stubbed API; no backend needed.

The project was built test-first: almost every feature has a `test(...)` commit with a failing test, followed by the `feat(...)` commit that makes it pass (see `git log`).

## API reference

All routes are under `/api`. Send the login token as `Authorization: Bearer <token>`. Errors come back as `{ "error": "..." }`.

| Method | Path | Who | What it does |
|---|---|---|---|
| POST | `/auth/register` | anyone | `{ name, email, password }` → 201 |
| POST | `/auth/login` | anyone | `{ email, password }` → `{ token, name }` (rate limited) |
| GET | `/events` | logged in | Upcoming events, soonest first, each with `seatsLeft` |
| GET | `/events/search?name=&venue=&from=&to=` | logged in | Filtered events; every filter optional, `to` includes the whole day |
| GET | `/events/:id` | logged in | One event with `seatsLeft` |
| POST | `/events` | admin | `{ name, venue, date, price, totalSeats }` → 201 |
| PUT | `/events/:id/add-seats` | admin | `{ seats }` adds seats to the total |
| DELETE | `/events/:id` | admin | Soft-deletes the event; its bookings show as event cancelled |
| POST | `/events/:id/book` | fan | `{ ticketCount }` → 201 booking, 409 if sold out / not enough seats / already happened |
| GET | `/bookings/me` | logged in | Your bookings with their event and `status` (`confirmed`, `cancelled`, `event_cancelled`) |
| DELETE | `/bookings/:id` | the booker | Cancels the booking (204); 409 if already cancelled, the event was cancelled or has started |

## Screenshots

### Logging in

![Login page](docs/screenshots/login.png)

### Upcoming events

The soonest gig headlines; each event shows date, venue, price, seats left and a ticket counter.

![Events page for a fan](docs/screenshots/events.png)

### Search as you type

Filtering by venue: results update a moment after you stop typing.

![Events filtered by venue](docs/screenshots/search.png)

### Booking on a phone

After booking 2 tickets: the confirmation, the updated seat count, and a sold-out event.

<img src="docs/screenshots/booking-mobile.png" alt="Booking tickets on a phone" width="360">

### My bookings

Upcoming bookings can be cancelled; cancelled and event-cancelled bookings stay as a record.

![My bookings page](docs/screenshots/my-bookings.png)

### Admin: events as an admin sees them

Admins see the whole list but get no ticket counter or Book button, and no My bookings tab.

![Events page for an admin](docs/screenshots/events-admin.png)

### Admin panel

![Admin panel](docs/screenshots/admin-events.png)

### Admin: adding an event

![Add event form](docs/screenshots/admin-add-event.png)

## My AI Usage

### Tools I used

- **Claude Code** (Anthropic's coding agent, running the Claude Opus 5.5 model) inside VS Code, for writing code, tests, commits and this README.
- **Impeccable**, a design skill for Claude Code, to choose the app's visual direction and review the finished UI.
- **Chrome DevTools** (through Claude Code) to open the running app, click through the flows and take the screenshots in this README.

### How I used them

- **Test-first, one step at a time.** For almost every feature I asked Claude for a failing test only, reviewed it, and had it committed as a `test(...)` commit. Then I asked for the smallest change that makes it pass, reviewed that, and had it committed as a `feat(...)` commit. That loop built the whole backend: register, login, events, search, booking, cancelling.
- **I made the product decisions; Claude wrote the code.** I decided the rules and changed them as I went:
  - separate search filters instead of one search box
  - soft delete for events that have bookings
  - admins can't book tickets or edit event details
  - a ticket counter instead of a dropdown
  - every event after the headliner at the same size
- **Claude pointed out problems I hadn't asked about, and I chose what to do with them.** Examples:
  - overbooking when two people book the last seats at once (fixed with a row lock)
  - tests that would have started failing once their fixed 2027 dates passed
  - the login rate limit running out inside the test suite
  - a stored `status` clashing with a computed one
- **Frontend and design.** Claude built the React pages from the backend routes, with failing tests for the Book and Cancel button rules first. The Impeccable skill offered visual directions on a decision page; I picked the festival lineup look. Then an independent AI review pass sent back fixes that were applied before I signed it off. `DESIGN.md` and `PRODUCT.md` were written with it.
- **I reviewed and committed every change.** Each commit was made only when I asked for it, with the message I chose. 90 of the 91 commits carry a `Co-authored-by: Claude` line, so the AI's part is visible in the history. A few times I reverted or redirected its work, for example undoing the first setup commit to switch the backend from TypeScript to JavaScript.

### Reflection

AI made me much faster, especially on the parts that are tedious to write by hand: test setup, validation, edge cases and a polished, responsive UI. The test-first loop kept it honest. Each change had to make a specific failing test pass, so I could check what it did instead of trusting a large diff.

It didn't replace the decisions. The rules of the product (who can book, what happens to bookings when an event is deleted, whether events can be edited) came from me, and several of them changed as I saw the app working. The most useful thing about the AI was that it raised the edge cases early, like simultaneous bookings and time-dependent tests. I still had to decide what the right behaviour was.
