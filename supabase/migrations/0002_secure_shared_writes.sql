create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.tournament_backend_config (
  id smallint primary key check (id = 1),
  token_hash text not null,
  updated_at timestamptz not null default now()
);
alter table private.tournament_backend_config enable row level security;
revoke all on table private.tournament_backend_config from public, anon, authenticated, service_role;

insert into private.tournament_backend_config (id, token_hash, updated_at)
values (1, 'ab28b529847cfdfc8c2985849af8b6ae571f54e0058d1d31aca51e89edc4f3ce', now())
on conflict (id) do update
set token_hash = excluded.token_hash,
    updated_at = excluded.updated_at;

create or replace function public.save_shared_tournament(p_token text, p_state jsonb)
returns bigint
language plpgsql
security definer
set search_path = ''
as $function$
declare
  expected_hash text;
  next_revision bigint;
  state_id uuid := '00000000-0000-4000-8000-000000000001';
begin
  select token_hash
    into expected_hash
    from private.tournament_backend_config
    where id = 1;

  if expected_hash is null
     or encode(extensions.digest(convert_to(coalesce(p_token, ''), 'UTF8'), 'sha256'), 'hex') <> expected_hash then
    raise exception 'Unauthorized' using errcode = '42501';
  end if;

  if p_state is null or jsonb_typeof(p_state) is distinct from 'object' then
    raise exception 'Invalid tournament state' using errcode = '22023';
  end if;
  if jsonb_typeof(p_state -> 'teams') is distinct from 'array' then
    raise exception 'Invalid teams data' using errcode = '22023';
  end if;
  if jsonb_array_length(p_state -> 'teams') > 8 then
    raise exception 'Too many tournament teams' using errcode = '22023';
  end if;
  if jsonb_typeof(p_state -> 'bouts') is distinct from 'object' then
    raise exception 'Invalid bout data' using errcode = '22023';
  end if;
  if p_state -> 'drawOrder' is not null and p_state -> 'drawOrder' <> 'null'::jsonb then
    if jsonb_typeof(p_state -> 'drawOrder') is distinct from 'array' then
      raise exception 'Invalid draw order' using errcode = '22023';
    end if;
    if jsonb_array_length(p_state -> 'drawOrder') <> 8 then
      raise exception 'Invalid draw order' using errcode = '22023';
    end if;
  end if;

  update public.tournament_state
    set state = p_state, updated_at = now()
    where id = state_id;
  if not found then
    insert into public.tournament_state (id, state, updated_at)
    values (state_id, p_state, now());
  end if;

  update public.tournament_revision
    set revision = revision + 1, updated_at = now()
    where id = state_id
    returning revision into next_revision;
  if not found then
    insert into public.tournament_revision (id, revision, updated_at)
    values (state_id, 1, now())
    returning revision into next_revision;
  end if;

  return next_revision;
end;
$function$;

revoke all on function public.save_shared_tournament(text, jsonb) from public, anon, authenticated;
grant execute on function public.save_shared_tournament(text, jsonb) to service_role;