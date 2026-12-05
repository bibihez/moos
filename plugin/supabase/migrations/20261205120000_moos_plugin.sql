-- Moos plugin: one collection per gift, one note per person who shared.
-- Only the server reads and writes these tables, with the service role key.
-- Row-level security is on with no policies, so the public keys get nothing.

create table if not exists public.moos_collections (
  id uuid primary key default gen_random_uuid(),
  invite_code text not null unique,
  organizer_key_hash text not null unique,
  friend_name text not null check (char_length(friend_name) between 1 and 60),
  occasion text check (char_length(occasion) <= 80),
  occasion_date date,
  budget text check (char_length(budget) <= 80),
  organizer_name text check (char_length(organizer_name) <= 60),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create table if not exists public.moos_notes (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references public.moos_collections (id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 60),
  is_organizer boolean not null default false,
  summary text not null check (char_length(summary) between 1 and 2000),
  themes text[] not null default '{}',
  avoid text check (char_length(avoid) <= 500),
  created_at timestamptz not null default now()
);

create index if not exists moos_notes_collection_idx on public.moos_notes (collection_id, created_at);
create index if not exists moos_collections_expires_idx on public.moos_collections (expires_at);

alter table public.moos_collections enable row level security;
alter table public.moos_notes enable row level security;
