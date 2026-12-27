create table if not exists public.tournament_state (
  id uuid primary key,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.tournament_revision (
  id uuid primary key,
  revision bigint not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.tournament_state enable row level security;
alter table public.tournament_revision enable row level security;

grant select on public.tournament_state to anon, authenticated;
grant select on public.tournament_revision to anon, authenticated;

drop policy if exists "Anyone can read the tournament" on public.tournament_state;
create policy "Anyone can read the tournament"
  on public.tournament_state
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Anyone can read the live revision" on public.tournament_revision;
create policy "Anyone can read the live revision"
  on public.tournament_revision
  for select
  to anon, authenticated
  using (true);

insert into public.tournament_state (id, state)
values (
  '00000000-0000-4000-8000-000000000001',
  '{"teams":[],"drawPublished":false,"drawOrder":null,"bouts":{},"champion":null,"drawId":null}'::jsonb
)
on conflict (id) do nothing;

insert into public.tournament_revision (id, revision)
values ('00000000-0000-4000-8000-000000000001', 0)
on conflict (id) do nothing;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'tournament_revision'
  ) then
    alter publication supabase_realtime add table public.tournament_revision;
  end if;
end
$$;
