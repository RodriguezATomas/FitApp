-- Base compartida: utilidades de auditoría, verificación de 2FA y límite de solicitudes.

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Devuelve true si la sesión cumple el nivel exigido: aal2 cuando el usuario tiene un factor 2FA verificado.
create or replace function public.mfa_requirement_met()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
    or not exists (
      select 1
      from auth.mfa_factors as factor
      where factor.user_id = auth.uid()
        and factor.status = 'verified'
    );
$$;

revoke execute on function public.mfa_requirement_met() from public, anon;
grant execute on function public.mfa_requirement_met() to authenticated;

-- Configuración de límites por ámbito; los valores los define el servidor, nunca el cliente.
create table public.rate_limit_scopes (
  scope text primary key check (scope ~ '^[a-z][a-z0-9_]{0,47}$'),
  max_requests integer not null check (max_requests > 0),
  window_seconds integer not null check (window_seconds between 1 and 604800),
  description text not null default ''
);

create table public.rate_limit_counters (
  scope text not null references public.rate_limit_scopes (scope) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  window_start timestamptz not null,
  request_count integer not null default 0,
  primary key (scope, user_id, window_start)
);

alter table public.rate_limit_scopes enable row level security;
alter table public.rate_limit_counters enable row level security;
revoke all on table public.rate_limit_scopes from anon, authenticated;
revoke all on table public.rate_limit_counters from anon, authenticated;

-- Consume una solicitud del usuario autenticado y devuelve si sigue dentro del límite.
create or replace function public.consume_rate_limit(p_scope text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_scope public.rate_limit_scopes%rowtype;
  v_window_start timestamptz;
  v_request_count integer;
begin
  if v_user_id is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;

  select * into v_scope from public.rate_limit_scopes where scope = p_scope;
  if not found then
    raise exception 'unknown rate limit scope' using errcode = '22023';
  end if;

  v_window_start := to_timestamp(
    floor(extract(epoch from now()) / v_scope.window_seconds) * v_scope.window_seconds
  );

  insert into public.rate_limit_counters as counter (scope, user_id, window_start, request_count)
  values (p_scope, v_user_id, v_window_start, 1)
  on conflict (scope, user_id, window_start)
  do update set request_count = counter.request_count + 1
  returning request_count into v_request_count;

  -- Limpieza ocasional de ventanas vencidas para que la tabla no crezca sin control.
  if random() < 0.01 then
    delete from public.rate_limit_counters where window_start < now() - interval '8 days';
  end if;

  return v_request_count <= v_scope.max_requests;
end;
$$;

revoke execute on function public.consume_rate_limit(text) from public, anon;
grant execute on function public.consume_rate_limit(text) to authenticated;
