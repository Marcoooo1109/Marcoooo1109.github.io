-- ============================================================
-- CHATJET — MIGRACIÓN DE CORRECCIONES (Supabase)
-- Ejecuta esto UNA vez en Supabase -> SQL Editor -> New query -> Run.
-- No borra tablas ni mensajes. Es segura para repetir.
-- ============================================================

-- Columnas que la app ya utiliza pero que faltaban en la instalación original.
alter table public.messages add column if not exists audio text;
alter table public.messages add column if not exists audio_dur integer;
alter table public.messages add column if not exists edited boolean default false;
alter table public.messages alter column ts set default (extract(epoch from now())*1000)::bigint;

alter table public.chats add column if not exists name text;
alter table public.chats add column if not exists is_group boolean default false;
alter table public.chats add column if not exists photo text;
alter table public.chats add column if not exists typing jsonb not null default '{}'::jsonb;

alter table public.users add column if not exists privacy_photo text not null default 'todos';
alter table public.users add column if not exists privacy_lastseen text not null default 'todos';

-- Contactos con alias propio de cada propietario.
create table if not exists public.contacts (
  id bigint generated always as identity primary key,
  owner uuid not null references public.users(id) on delete cascade,
  contact uuid not null references public.users(id) on delete cascade,
  name text,
  created bigint default (extract(epoch from now())*1000)::bigint,
  unique(owner, contact)
);

-- Estados que ya utiliza la interfaz de la versión Supabase.
create table if not exists public.statuses (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  text text,
  img text,
  ts bigint not null default (extract(epoch from now())*1000)::bigint,
  bg integer default 0,
  seen_by uuid[] not null default '{}'
);

-- Suscripciones Web Push. La clave privada VAPID debe guardarse en un backend,
-- nunca en este archivo HTML.
create table if not exists public.push_subs (
  endpoint text primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  p256dh text not null,
  auth text not null,
  created_at bigint default (extract(epoch from now())*1000)::bigint
);

create index if not exists contacts_owner_idx on public.contacts(owner);
create index if not exists statuses_user_ts_idx on public.statuses(user_id, ts);
create index if not exists push_subs_user_idx on public.push_subs(user_id);

-- Seguridad RLS de las tablas nuevas.
alter table public.contacts enable row level security;
alter table public.statuses enable row level security;
alter table public.push_subs enable row level security;

drop policy if exists contacts_read_own on public.contacts;
create policy contacts_read_own on public.contacts for select to authenticated using (auth.uid() = owner);
drop policy if exists contacts_insert_own on public.contacts;
create policy contacts_insert_own on public.contacts for insert to authenticated with check (auth.uid() = owner);
drop policy if exists contacts_update_own on public.contacts;
create policy contacts_update_own on public.contacts for update to authenticated using (auth.uid() = owner) with check (auth.uid() = owner);
drop policy if exists contacts_delete_own on public.contacts;
create policy contacts_delete_own on public.contacts for delete to authenticated using (auth.uid() = owner);

drop policy if exists statuses_read_authenticated on public.statuses;
create policy statuses_read_authenticated on public.statuses for select to authenticated using (true);
drop policy if exists statuses_insert_own on public.statuses;
create policy statuses_insert_own on public.statuses for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists statuses_update_own on public.statuses;
create policy statuses_update_own on public.statuses for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists statuses_delete_own on public.statuses;
create policy statuses_delete_own on public.statuses for delete to authenticated using (auth.uid() = user_id);

drop policy if exists push_read_own on public.push_subs;
create policy push_read_own on public.push_subs for select to authenticated using (auth.uid() = user_id);
drop policy if exists push_insert_own on public.push_subs;
create policy push_insert_own on public.push_subs for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists push_update_own on public.push_subs;
create policy push_update_own on public.push_subs for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists push_delete_own on public.push_subs;
create policy push_delete_own on public.push_subs for delete to authenticated using (auth.uid() = user_id);

grant select, insert, update, delete on public.contacts, public.statuses, public.push_subs to authenticated;
grant usage on all sequences in schema public to authenticated;

-- Tiempo real: messages y chats ya deben estar en la publicación. El DO evita
-- el error "already member" si la instalación original ya los añadió.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'chats'
  ) then
    alter publication supabase_realtime add table public.chats;
  end if;
end $$;
