-- Registros de progreso por ejercicio: fecha, peso con su unidad, series, repeticiones y notas.

create type public.weight_unit as enum ('kg', 'lb');

create table public.exercise_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  exercise_id uuid not null,
  performed_on date not null check (performed_on >= date '2000-01-01'),
  weight numeric(7, 2) check (weight is null or (weight > 0 and weight <= 2000)),
  weight_unit public.weight_unit not null default 'kg',
  sets smallint not null check (sets between 1 and 50),
  repetitions smallint not null check (repetitions between 1 and 1000),
  notes text check (notes is null or char_length(notes) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- La clave compuesta impide registrar progreso sobre ejercicios de otro usuario.
  foreign key (exercise_id, user_id) references public.exercises (id, user_id) on delete cascade
);

create index exercise_logs_user_exercise_date_idx
  on public.exercise_logs (user_id, exercise_id, performed_on desc);

create trigger exercise_logs_set_updated_at before update on public.exercise_logs
for each row execute function public.set_updated_at();

-- Un día de margen porque la fecha del servidor es UTC; la app valida contra la zona horaria del usuario.
create or replace function public.validate_exercise_log()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.performed_on > current_date + 1 then
    raise exception 'performed_on cannot be in the future' using errcode = '22023';
  end if;
  return new;
end;
$$;

create trigger exercise_logs_validate before insert or update on public.exercise_logs
for each row execute function public.validate_exercise_log();

alter table public.exercise_logs enable row level security;
revoke all on table public.exercise_logs from anon;
revoke update on table public.exercise_logs from authenticated;
grant update (performed_on, weight, weight_unit, sets, repetitions, notes)
  on public.exercise_logs to authenticated;

create policy exercise_logs_select_own on public.exercise_logs
for select to authenticated using ((select auth.uid()) = user_id);
create policy exercise_logs_insert_own on public.exercise_logs
for insert to authenticated with check ((select auth.uid()) = user_id);
create policy exercise_logs_update_own on public.exercise_logs
for update to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy exercise_logs_delete_own on public.exercise_logs
for delete to authenticated using ((select auth.uid()) = user_id);
create policy exercise_logs_require_mfa on public.exercise_logs
as restrictive for all to authenticated
using ((select public.mfa_requirement_met())) with check ((select public.mfa_requirement_met()));

insert into public.rate_limit_scopes (scope, max_requests, window_seconds, description) values
  ('progress_write', 300, 3600, 'Altas, cambios y bajas de registros de progreso');
