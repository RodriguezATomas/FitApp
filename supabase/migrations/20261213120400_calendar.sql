-- Calendario de entrenamientos: eventos con estado, rutina opcional y un recordatorio opcional.

create type public.calendar_event_status as enum ('pending', 'done', 'cancelled');

create table public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  starts_at timestamptz not null check (
    starts_at >= timestamptz '2000-01-01 00:00:00+00' and starts_at < timestamptz '2101-01-01 00:00:00+00'
  ),
  ends_at timestamptz not null,
  location text check (location is null or char_length(location) <= 120),
  notes text check (notes is null or char_length(notes) <= 1000),
  status public.calendar_event_status not null default 'pending',
  routine_id uuid,
  reminder_minutes_before integer check (
    reminder_minutes_before is null or reminder_minutes_before between 0 and 10080
  ),
  remind_at timestamptz,
  reminder_acknowledged_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint calendar_events_valid_duration check (
    ends_at > starts_at and ends_at <= starts_at + interval '24 hours'
  ),
  -- La clave compuesta impide enlazar rutinas ajenas; si se borra la rutina, el evento queda sin ella.
  foreign key (routine_id, user_id) references public.routines (id, user_id) on delete set null (routine_id)
);

create index calendar_events_user_starts_idx on public.calendar_events (user_id, starts_at);
create index calendar_events_pending_reminders_idx on public.calendar_events (user_id, remind_at)
  where remind_at is not null and reminder_acknowledged_at is null;

create trigger calendar_events_set_updated_at before update on public.calendar_events
for each row execute function public.set_updated_at();

-- La hora del aviso la calcula la base, así nunca queda desfasada del evento.
create or replace function public.prepare_calendar_event_reminder()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'pending' and new.reminder_minutes_before is not null then
    new.remind_at := new.starts_at - make_interval(mins => new.reminder_minutes_before);
  else
    new.remind_at := null;
  end if;

  if tg_op = 'INSERT' or new.remind_at is distinct from old.remind_at then
    -- Un aviso nuevo (otra hora, otra anticipación o el evento reactivado) se vuelve a mostrar.
    new.reminder_acknowledged_at := null;
  elsif new.reminder_acknowledged_at is not null
    and new.reminder_acknowledged_at is distinct from old.reminder_acknowledged_at then
    new.reminder_acknowledged_at := now();
  end if;
  return new;
end;
$$;

create trigger calendar_events_prepare_reminder before insert or update on public.calendar_events
for each row execute function public.prepare_calendar_event_reminder();

alter table public.calendar_events enable row level security;
revoke all on table public.calendar_events from anon;
revoke update on table public.calendar_events from authenticated;
grant update (
  title, starts_at, ends_at, location, notes, status, routine_id,
  reminder_minutes_before, reminder_acknowledged_at
) on public.calendar_events to authenticated;

create policy calendar_events_select_own on public.calendar_events
for select to authenticated using ((select auth.uid()) = user_id);
create policy calendar_events_insert_own on public.calendar_events
for insert to authenticated with check ((select auth.uid()) = user_id);
create policy calendar_events_update_own on public.calendar_events
for update to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy calendar_events_delete_own on public.calendar_events
for delete to authenticated using ((select auth.uid()) = user_id);
create policy calendar_events_require_mfa on public.calendar_events
as restrictive for all to authenticated
using ((select public.mfa_requirement_met())) with check ((select public.mfa_requirement_met()));

insert into public.rate_limit_scopes (scope, max_requests, window_seconds, description) values
  ('calendar_write', 300, 3600, 'Altas, cambios, bajas de eventos del calendario y confirmación de recordatorios');
