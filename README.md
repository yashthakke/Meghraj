# Reading List Manager

A personal reading tracker: add books, log progress, rate what you've
finished, and see your overall completion rate at a glance.

**Stack:** Next.js 14 (App Router) · TypeScript · Supabase (Auth + Postgres +
Row Level Security) · Tailwind CSS · react-hook-form + zod

---

## Table of contents

1. [Project approach](#project-approach)
2. [Features](#features)
3. [Setup instructions](#setup-instructions)
4. [Project structure](#project-structure)
5. [Key logic & implementation details](#key-logic--implementation-details)
6. [Design system](#design-system)

---

## Project approach

The brief asked for a fairly standard CRUD app, but with a few specific
technical constraints (`useMemo` for a derived stat, a custom-hook or Context
state layer, a compound-component UI, and schema-validated forms). Rather
than bolt those on afterward, the app was structured around them from the
start:

- **Data flows one direction, through one hook.** `useReadingList`
  (`lib/hooks/useReadingList.ts`) is the single source of truth for the
  books array. Every Create/Update/Delete action goes through it, and every
  derived value (the filtered list, the completion-rate stats) is computed
  from its state with `useMemo`. Nothing in the UI layer talks to Supabase
  directly except this hook.
- **Server does the first fetch, client does the rest.** `app/books/page.tsx`
  is a Server Component: it checks the session and does the initial
  `select()` before any JavaScript reaches the browser, so the page isn't
  empty on first paint. From there, `BooksClient.tsx` (and the hook it uses)
  take over for all interactivity.
- **Security lives in the database, not just the UI.** Middleware redirects
  logged-out users away from `/books`, but the real boundary is Postgres Row
  Level Security — every policy checks `auth.uid() = user_id`, so even a bug
  in the client code can't leak one user's books to another.
- **Validation is declarative, not imperative.** Instead of hand-written
  `if` checks scattered through submit handlers, all form rules — required
  fields, `total_pages > 0`, "current page can't exceed total pages",
  "finished books need a rating" — live in two `zod` schemas that
  `react-hook-form` runs automatically on submit.
- **The UI is composed, not duplicated.** `BookCard` is a compound
  component (`.Root` / `.Header` / `.Progress` / `.Actions`) sharing state
  through Context, and every button/card/input in the app is built from a
  small shared set of CSS classes in `globals.css` rather than one-off
  Tailwind strings — so the whole product's look can be changed from one
  file.

## Features

| Area | What's implemented |
|---|---|
| **Auth** | Email/password sign up & login via Supabase Auth. `/books` and `/reading-list` are protected by middleware — unauthenticated visitors are redirected to `/login` and back again after login. |
| **Create** | Form to add a book: title, author, genre, total pages, target finish date. |
| **Read** | Responsive grid of the user's books, debounced search (title/author), and status filter tabs (To Read / In Progress / Finished). |
| **Update** | Edit any book's details, update current page and status, and leave a 1–5 star rating once it's marked Finished. |
| **Delete** | Remove a book, gated behind a confirmation modal. |
| **Progress tracking** | Summary banner showing `finished / total` as a completion rate, computed with `useMemo` and recalculated automatically on every create/update/delete. |
| **Forms & validation** | `react-hook-form` + `zod` — required title/author, `total_pages > 0`, current page can't exceed total pages, a rating is required before a book can be saved as Finished. |
| **UX polish** | Loading skeletons, an empty-state placeholder, toast notifications on every success/failure, and a dark mode toggle persisted to `localStorage`. |

## Setup instructions

### 1. Create a Supabase project

Go to [supabase.com](https://supabase.com) and create a new project. Open
**SQL Editor → New query**, paste in the contents of `supabase/schema.sql`,
and run it. This creates the `books` table, enables Row Level Security, and
adds the policies that scope every query to the logged-in user.

By default Supabase requires email confirmation for new sign-ups. For local
testing you can turn this off under **Authentication → Providers → Email →
Confirm email**.

### 2. Configure environment variables

```bash
cp .env.local.example .env.local
```

Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from
**Project Settings → API** in your Supabase dashboard.

### 3. Install & run

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` — you'll land on `/signup`, create an account,
and land on `/books`.

### 4. (Optional) Production build

```bash
npm run build
npm start
```

## Project structure

```
app/
  layout.tsx               Root layout: fonts, theme-init script, toast provider
  page.tsx                 Redirects to /books (logged in) or /login
  login/page.tsx           Email/password login
  signup/page.tsx          Email/password sign up
  books/
    page.tsx                Server Component — auth check + initial data fetch
    BooksClient.tsx          Thin presentational component wiring the
                              useReadingList hook up to the UI
  globals.css               The entire design system (tokens, type scale,
                              component classes) — see "Design system" below

components/
  BookCard.tsx              Compound component: .Root / .Header / .Progress /
                              .Actions, sharing state via React Context
  BookFormModal.tsx         Modal shell — chooses Create or Edit form
  CreateBookForm.tsx        react-hook-form + zod: "Add a book" form
  EditBookForm.tsx          react-hook-form + zod: edit / progress / rating form
  FormField.tsx             Shared label + error wrapper used by both forms
  ConfirmModal.tsx          Generic confirm dialog (used for delete)
  SummaryBanner.tsx         Completion-rate banner
  SearchAndFilterBar.tsx    Debounced search input + status filter tabs
  BookGridSkeleton.tsx      Loading skeleton grid
  EmptyState.tsx            Empty list / no-results placeholder
  StarRating.tsx            1–5 star input & read-only display
  ThemeToggle.tsx           Dark mode toggle (persists to localStorage)

lib/
  types.ts                  Shared TypeScript types (Book, BookStatus, ...)
  validation/book-schema.ts  Zod schemas for the create & edit forms
  hooks/
    useReadingList.ts         Custom hook: books state, CRUD, search/filter,
                               and the useMemo'd summary stats
    useDebounce.ts             Debounce hook used by search
  supabase/
    client.ts                 Supabase client for the browser
    server.ts                 Supabase client for Server Components

middleware.ts               Route protection + Supabase session refresh
supabase/schema.sql         Table definition, RLS policies, triggers
.env.local.example          Template for required environment variables
```

## Key logic & implementation details

### Reading completion rate (`useMemo`)

The spec's core formula —
`Reading Completion Rate = Finished Books / Total Books` — lives in
`lib/hooks/useReadingList.ts`:

```ts
const stats = useMemo(() => {
  const total = books.length;
  const finished = books.filter((b) => b.status === "finished").length;
  const inProgress = books.filter((b) => b.status === "in_progress").length;
  const completionRate = total === 0 ? 0 : Math.round((finished / total) * 100);
  return { total, finished, inProgress, completionRate };
}, [books]);
```

Every create/update/delete handler in the same hook ends by calling
`setBooks(...)` with a new array. Because `stats` depends on `books`, React
recomputes it automatically the next render — no manual refetch or event
bus needed. `SummaryBanner` just renders whatever `stats.completionRate`
currently is.

### State management: a single custom hook

`useReadingList` is the one place that talks to Supabase. It returns:

- `books` / `filteredBooks` — full list and the search+filter result
- `stats` — the `useMemo`'d completion numbers above
- `searchInput`, `setSearchInput`, `statusFilter`, `setStatusFilter`
- `createBook`, `updateBook`, `deleteBook` — each returns a `boolean` so the
  caller knows whether to close a modal
- `loading`, `saving` — for skeletons and disabled buttons

`BooksClient.tsx` only keeps *UI-only* state locally (which modal is open,
which book is pending delete) — everything data-related comes from the hook.
This separation means the data layer could be reused by a different view
(e.g. a compact list mode) without duplicating any Supabase logic.
Debounced search

SearchAndFilterBar's input updates searchInput state immediately (so typing feels instant), but useReadingList filters against a debounced copy of that value (useDebounce, 350ms), so the list doesn't refilter on every keystroke.