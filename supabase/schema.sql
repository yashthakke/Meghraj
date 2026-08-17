-- Reading List Manager: database schema
-- Run this in the Supabase SQL editor (Project > SQL Editor > New query).

-- 1. Table -------------------------------------------------------------

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title  unique text not null,
  author text not null,
  genre text,
  total_pages integer not null check (total_pages > 0),
  current_page integer not null default 0 check (current_page >= 0),
  target_finish_date date,
  status text not null default 'to_read' check (status in ('to_read', 'in_progress', 'finished')),
  rating smallint check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Keep current_page from ever exceeding total_pages at the database level too.
alter table public.books
  add constraint current_page_within_total check (current_page <= total_pages);

-- 2. Auto-update updated_at ---------------------------------------------

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists books_set_updated_at on public.books;
create trigger books_set_updated_at
  before update on public.books
  for each row execute function public.set_updated_at();

-- 3. Row Level Security ---------------------------------------------------
-- Every user can only ever see and modify their own books.

alter table public.books enable row level security;

create policy "Users can view their own books"
  on public.books for select
  using (auth.uid() = user_id);

create policy "Users can insert their own books"
  on public.books for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own books"
  on public.books for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own books"
  on public.books for delete
  using (auth.uid() = user_id);

-- 4. Helpful index for search/filter -------------------------------------

create index if not exists books_user_id_idx on public.books (user_id);
create index if not exists books_status_idx on public.books (status);
