revoke insert, update, delete, truncate, references, trigger
on table public.tournament_state
from service_role;

revoke insert, update, delete, truncate, references, trigger
on table public.tournament_revision
from service_role;