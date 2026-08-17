Here's the flow for each piece, tied to the actual files.

## Supabase logic

**Two separate clients, because cookies work differently in each context:**

- `lib/supabase/client.ts` → `createBrowserClient()` — used inside Client Components (forms, buttons, the `useReadingList` hook). Reads/writes the session cookie directly in the browser.
- `lib/supabase/server.ts` → `createServerClient()` — used in Server Components (`app/books/page.tsx`). Reads/writes cookies through Next's `cookies()` API since Server Components can't touch `document.cookie`.

**Auth flow:**
1. `middleware.ts` runs on every request to `/books`, `/reading-list`, `/login`, `/signup`. It creates a server Supabase client, calls `supabase.auth.getUser()` (this also refreshes the session cookie if it's close to expiring), then redirects: no user on a protected route → `/login?redirectedFrom=<path>`; logged-in user on `/login` or `/signup` → `/books`.
2. On `/login`, submitting the form calls `supabase.auth.signInWithPassword()` client-side, then `router.push(redirectedFrom ?? "/books")`.
3. `app/books/page.tsx` is a Server Component — it double-checks `getUser()` server-side (belt and suspenders with the middleware) *and* does the first `select()` on the `books` table before any HTML reaches the browser, so the page isn't empty on load. It passes that data down as `initialBooks` into `BooksClient`.

**Data flow after that:** everything else — search, filter, create, update, delete — goes through `lib/hooks/useReadingList.ts`, the only place besides `page.tsx` that touches the `books` table. Each CRUD function (`createBook`/`updateBook`/`deleteBook`) does the Supabase call, then updates local `books` state on success (`setBooks(...)`) and fires a toast on success or failure. Nothing else in the component tree calls Supabase directly.

**Security isn't just "don't show the button"** — `supabase/schema.sql` enables Row Level Security on `books` with four policies (`select`/`insert`/`update`/`delete`), each requiring `auth.uid() = user_id`. So even if the client sent a malformed query, Postgres itself refuses to return or touch rows belonging to another user.

## Light/dark theme

Three pieces working together:

1. **Flash prevention** — `app/layout.tsx` inlines a tiny script in `<head>` that runs *before* React hydrates:
```js
var stored = localStorage.getItem("theme");
var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
var theme = stored || (prefersDark ? "dark" : "light");
if (theme === "dark") document.documentElement.classList.add("dark");
```
This has to be a raw `<script>`, not a React effect — an effect runs *after* first paint, which would cause a visible light-mode flash for dark-mode users.

2. **The toggle** — `components/ThemeToggle.tsx` just flips the `dark` class on `<html>` and writes the choice to `localStorage`:
```ts
document.documentElement.classList.toggle("dark", next);
localStorage.setItem("theme", next ? "dark" : "light");
```

3. **The actual colors** — `app/globals.css` defines every color as a CSS variable in `:root` (light values) and again in `.dark` (dark values) — e.g. `--color-paper`, `--color-ink`, `--color-brand`. Every component class (`.surface-card`, `.field-input`, `.btn-primary`, etc.) references `rgb(var(--color-...))` instead of a hardcoded color, so toggling the `.dark` class on `<html>` swaps every surface/text/border color across the whole app in one shot — no component needs its own dark-mode logic.

## Search and the three filter options

Two independent pieces of state in `useReadingList`, combined into one derived list:

```ts
const [searchInput, setSearchInput] = useState("");
const debouncedSearch = useDebounce(searchInput, 350);
const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
```

`StatusFilter` is `BookStatus | "all"` — so `SearchAndFilterBar` renders four tabs total (All, To Read, In Progress, Finished), but only three are actual `BookStatus` values; "All" just skips the status check.

**Why debounce:** the `<input>` is bound to `searchInput` directly, so typing feels instant. But the filtering logic reads `debouncedSearch` instead — `useDebounce` resets its internal timer on every keystroke and only "commits" the value 350ms after you stop typing. That means the list doesn't re-filter on every character, just once you pause.

**The actual filter**, a `useMemo` so it only recomputes when one of its three inputs changes:
```ts
const filteredBooks = useMemo(() => {
  const query = debouncedSearch.trim().toLowerCase();
  return books.filter((book) => {
    const matchesStatus = statusFilter === "all" || book.status === statusFilter;
    const matchesQuery =
      query === "" ||
      book.title.toLowerCase().includes(query) ||
      book.author.toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });
}, [books, statusFilter, debouncedSearch]);
```
Both conditions are AND'd — so typing "haig" while the filter is set to "Finished" only shows finished books by Matt Haig, for example.

## Why total pages / current page / rating show up conditionally

Two different forms, because create and edit collect different things:

- **`CreateBookForm`** only ever asks for title, author, genre, total pages, target date — a new book always starts as `status: "to_read"`, `current_page: 0`, `rating: null`, set directly in `createBook()`. There's no status/progress UI here at all.

- **`EditBookForm`** is where the conditional fields live. It uses `react-hook-form`'s `watch()` to read the live value of the `status` field as the user changes it:
```tsx
const status = watch("status");
const totalPages = watch("total_pages");

{status !== "to_read" && (
  <Field label={`Current page (of ${totalPages || "?"})`}>
    <input type="number" min={0} max={totalPages} {...register("current_page")} />
  </Field>
)}

{status === "finished" && (
  <Field label="Your rating">
    <Controller name="rating" control={control}
      render={({ field }) => <StarRating value={field.value ?? 0} onChange={field.onChange} />}
    />
  </Field>
)}
```
So: pick "To Read" → no progress field at all. Pick "In Progress" → current-page input appears (capped visually at `total_pages`). Pick "Finished" → the star rating appears too.

The star rating specifically needs `Controller` instead of plain `register()` because it's a custom component (a row of clickable SVGs), not a native `<input>` — `register()` only knows how to wire up native form elements.

**Validation backs this up server-side of the form** — `editBookSchema` in `lib/validation/book-schema.ts` has two `.refine()` rules that fire regardless of what's currently visible: `current_page` can never exceed `total_pages`, and if `status === "finished"`, `rating` must be ≥ 1. So even if someone scripted a submit bypassing the UI, the schema still rejects an invalid combination.

Here’s a more professional version you can include in your submission/README:

### Database Design & Data Integration

For better data integrity, I have made the **`title` field in the `books` table unique**. This prevents users from adding the same book title multiple times and helps maintain consistent data.

Since **Supabase Authentication** manages the user sign-up and authentication data, there is no need to manually create a separate user authentication table.

For the **`books` table**, there are two ways to create the database structure:

1. **Using the Supabase Table Editor** – You can manually create the table and define its columns and fields through the Supabase dashboard.
2. **Using SQL** – The table can also be created by running a SQL schema file, which is useful for keeping the database structure version-controlled and making setup easier.

For reference, I have included the SQL schema file in the project:

```text
supabase/schema.sql
```

The schema file contains the required table definitions, constraints, and other database configurations needed for the project.
