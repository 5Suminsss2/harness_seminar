-- Reference schema for the real Supabase backend. Not executed by this repo
-- (the app currently runs on src/lib/backend/mockBackend.ts) — apply with
-- `supabase db push` once a real project is connected. See docs/DATABASE.md.

create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  work_type_id text not null,
  work_type_label text not null,
  title text not null,
  review_text text not null,
  analysis jsonb not null, -- { mood, emotion, colors: [3 hex], symbols: string[], summary }
  art_variant_seed integer not null,
  art_storage_path text not null, -- path in the `ticket-art` storage bucket, not a data URL
  created_at timestamptz not null default now()
);

create index if not exists tickets_owner_id_idx on public.tickets (owner_id);

alter table public.tickets enable row level security;

-- Owners can only see/modify their own tickets (CLAUDE.md invariant 5).
create policy "tickets_select_own" on public.tickets
  for select using (auth.uid() = owner_id);

create policy "tickets_insert_own" on public.tickets
  for insert with check (auth.uid() = owner_id);

create policy "tickets_update_own" on public.tickets
  for update using (auth.uid() = owner_id);

create policy "tickets_delete_own" on public.tickets
  for delete using (auth.uid() = owner_id);

-- Storage: ticket art PNGs live in a private bucket, not inlined as data
-- URLs (the mock backend inlines them in localStorage only because it has
-- no real storage to call).
insert into storage.buckets (id, name, public)
values ('ticket-art', 'ticket-art', false)
on conflict (id) do nothing;

create policy "ticket_art_owner_rw" on storage.objects
  for all using (bucket_id = 'ticket-art' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'ticket-art' and (storage.foldername(name))[1] = auth.uid()::text);
