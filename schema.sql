-- Run in Supabase: SQL Editor > New query.
-- Replace owner@example.com with your email (the one you use to sign in).

create table public.notes (
  id          uuid primary key default gen_random_uuid(),
  title       text not null check (char_length(title) between 1 and 200),
  description text not null check (char_length(description) between 1 and 1000),
  doc_url     text not null check (doc_url ~ '^https://docs\.google\.com/document/'),
  published   boolean not null default true,
  created_at  timestamptz not null default now()
);

alter table public.notes enable row level security;

-- Visitors (anon key) can read published notes only.
create policy "public reads published"
  on public.notes for select
  using (published = true);

-- The owner can read everything, including drafts.
create policy "owner reads all"
  on public.notes for select to authenticated
  using ((auth.jwt() ->> 'email') = 'owner@example.com');

-- Only the owner can write.
create policy "owner inserts"
  on public.notes for insert to authenticated
  with check ((auth.jwt() ->> 'email') = 'owner@example.com');

create policy "owner updates"
  on public.notes for update to authenticated
  using ((auth.jwt() ->> 'email') = 'owner@example.com')
  with check ((auth.jwt() ->> 'email') = 'owner@example.com');

create policy "owner deletes"
  on public.notes for delete to authenticated
  using ((auth.jwt() ->> 'email') = 'owner@example.com');
