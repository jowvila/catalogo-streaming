create table if not exists public.list_items (
  user_id uuid not null references auth.users (id) on delete cascade,
  tmdb_id integer not null,
  media_type text not null check (media_type in ('movie', 'tv')),
  title text not null,
  poster_path text,
  status text not null check (status in ('want', 'watched')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, tmdb_id, media_type)
);

alter table public.list_items enable row level security;

create policy "list_items_select_own" on public.list_items
  for select using (auth.uid() = user_id);

create policy "list_items_insert_own" on public.list_items
  for insert with check (auth.uid() = user_id);

create policy "list_items_update_own" on public.list_items
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "list_items_delete_own" on public.list_items
  for delete using (auth.uid() = user_id);

-- Define o status de um título (want/watched) sem duplicar: troca o status na
-- linha existente via ON CONFLICT.
create or replace function public.set_list_status (
  p_tmdb_id integer,
  p_media_type text,
  p_title text,
  p_poster_path text,
  p_status text
) returns void
language sql
security invoker
as $$
  insert into public.list_items (user_id, tmdb_id, media_type, title, poster_path, status)
  values (auth.uid(), p_tmdb_id, p_media_type, p_title, p_poster_path, p_status)
  on conflict (user_id, tmdb_id, media_type) do update set
    status = excluded.status,
    title = excluded.title,
    poster_path = excluded.poster_path,
    updated_at = now();
$$;

-- Privilégios para os papéis do Supabase (o RLS acima restringe as linhas por dono).
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.list_items to anon, authenticated;
grant execute on function public.set_list_status (
  integer, text, text, text, text
) to anon, authenticated;
