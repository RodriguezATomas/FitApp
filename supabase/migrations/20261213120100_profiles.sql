-- Perfil por usuario, creado automáticamente al registrarse.

create or replace function public.is_valid_time_zone(p_time_zone text)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (select 1 from pg_catalog.pg_timezone_names where name = p_time_zone);
$$;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) between 1 and 60),
  time_zone text not null default 'UTC',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.validate_profile()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not public.is_valid_time_zone(new.time_zone) then
    raise exception 'invalid time zone' using errcode = '22023';
  end if;
  return new;
end;
$$;

create trigger profiles_validate
before insert or update on public.profiles
for each row execute function public.validate_profile();

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_time_zone text := new.raw_user_meta_data ->> 'time_zone';
begin
  if v_time_zone is null or not public.is_valid_time_zone(v_time_zone) then
    v_time_zone := 'UTC';
  end if;
  insert into public.profiles (id, time_zone) values (new.id, v_time_zone);
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
revoke all on table public.profiles from anon;
revoke insert, update, delete on table public.profiles from authenticated;
grant update (display_name, time_zone) on table public.profiles to authenticated;

create policy profiles_select_own on public.profiles
for select to authenticated
using ((select auth.uid()) = id);

create policy profiles_update_own on public.profiles
for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy profiles_require_mfa on public.profiles
as restrictive for all to authenticated
using ((select public.mfa_requirement_met()))
with check ((select public.mfa_requirement_met()));
