-- ============================================================
-- CHATJET en SUPABASE — Script de instalacion (pegar entero)
-- Supabase -> SQL Editor -> New query -> pegar -> Run
-- ============================================================

-- 1) TABLAS ---------------------------------------------------
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  username_lower text not null unique,
  name text,
  bio text,
  bday text,
  photo text,
  code text not null unique,
  created_at bigint default (extract(epoch from now())*1000)::bigint
);

create table if not exists public.chats (
  id text primary key,
  users uuid[] not null,
  last_ts bigint default 0,
  last_txt text,
  unread jsonb not null default '{}'::jsonb,
  last_seen jsonb not null default '{}'::jsonb
);

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  chat_id text not null references public.chats(id) on delete cascade,
  sender uuid not null,
  text text default '',
  img text,
  once boolean default false,
  once_viewed boolean default false,
  deleted boolean default false,
  ts bigint not null,
  reply jsonb,
  read_by uuid[] not null default '{}',
  reactions jsonb not null default '{}'::jsonb,
  saved_by uuid[] not null default '{}'
);

create index if not exists messages_chat_idx on public.messages(chat_id);

-- 2) SEGURIDAD (RLS): nadie toca lo ajeno ---------------------
alter table public.users enable row level security;
alter table public.chats enable row level security;
alter table public.messages enable row level security;

drop policy if exists "users_read" on public.users;
drop policy if exists "users_insert_own" on public.users;
drop policy if exists "users_update_own" on public.users;
create policy "users_read" on public.users for select using (auth.role() = 'authenticated');
create policy "users_insert_own" on public.users for insert with check (auth.uid() = id);
create policy "users_update_own" on public.users for update using (auth.uid() = id);

drop policy if exists "chats_member_read" on public.chats;
drop policy if exists "chats_member_insert" on public.chats;
drop policy if exists "chats_member_update" on public.chats;
create policy "chats_member_read" on public.chats for select using (auth.uid() = ANY(users));
create policy "chats_member_insert" on public.chats for insert with check (auth.uid() = ANY(users));
create policy "chats_member_update" on public.chats for update using (auth.uid() = ANY(users));

drop policy if exists "msg_member_read" on public.messages;
drop policy if exists "msg_member_insert" on public.messages;
drop policy if exists "msg_member_update" on public.messages;
create policy "msg_member_read" on public.messages for select
  using (exists (select 1 from public.chats c where c.id = chat_id and auth.uid() = ANY(c.users)));
create policy "msg_member_insert" on public.messages for insert
  with check (exists (select 1 from public.chats c where c.id = chat_id and auth.uid() = ANY(c.users)));
create policy "msg_member_update" on public.messages for update
  using (exists (select 1 from public.chats c where c.id = chat_id and auth.uid() = ANY(c.users)));

-- 3) TIEMPO REAL (mensajes al instante) -----------------------
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.chats;
