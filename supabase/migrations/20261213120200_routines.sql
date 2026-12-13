-- Biblioteca de ejercicios, rutinas y ejercicios dentro de cada rutina.

create type public.exercise_difficulty as enum ('beginner', 'intermediate', 'advanced');

create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  muscle_groups text[] not null default '{}' check (
    cardinality(muscle_groups) <= 13
    and muscle_groups <@ array[
      'chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms', 'core',
      'glutes', 'quadriceps', 'hamstrings', 'calves', 'full_body', 'cardio'
    ]::text[]
  ),
  difficulty public.exercise_difficulty,
  notes text check (notes is null or char_length(notes) <= 2000),
  video_url text check (video_url is null or (char_length(video_url) <= 500 and video_url ~ '^https://')),
  video_path text check (video_path is null or char_length(video_path) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  check (video_url is null or video_path is null),
  -- El archivo debe estar en la carpeta del dueño: <user_id>/<exercise_id>/...
  check (video_path is null or video_path like user_id::text || '/' || id::text || '/%')
);

create table public.routines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  description text check (description is null or char_length(description) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create table public.routine_exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  routine_id uuid not null,
  exercise_id uuid not null,
  position integer not null default 0 check (position >= 0),
  sets smallint check (sets is null or sets between 1 and 50),
  repetitions smallint check (repetitions is null or repetitions between 1 and 1000),
  rest_seconds smallint check (rest_seconds is null or rest_seconds between 0 and 3600),
  notes text check (notes is null or char_length(notes) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Las claves compuestas garantizan que rutina y ejercicio sean del mismo usuario.
  foreign key (routine_id, user_id) references public.routines (id, user_id) on delete cascade,
  foreign key (exercise_id, user_id) references public.exercises (id, user_id) on delete cascade,
  constraint routine_exercises_position_unique unique (routine_id, position) deferrable initially deferred
);

create index exercises_user_name_idx on public.exercises (user_id, name);
create index routines_user_name_idx on public.routines (user_id, name);
create index routine_exercises_exercise_idx on public.routine_exercises (exercise_id);

create trigger exercises_set_updated_at before update on public.exercises
for each row execute function public.set_updated_at();
create trigger routines_set_updated_at before update on public.routines
for each row execute function public.set_updated_at();
create trigger routine_exercises_set_updated_at before update on public.routine_exercises
for each row execute function public.set_updated_at();

-- Todo ejercicio nuevo va al final de la rutina; el orden solo cambia con reorder_routine_exercises.
create or replace function public.assign_routine_exercise_position()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  select coalesce(max(position) + 1, 0) into new.position
  from public.routine_exercises
  where routine_id = new.routine_id;
  return new;
end;
$$;

create trigger routine_exercises_assign_position before insert on public.routine_exercises
for each row execute function public.assign_routine_exercise_position();

-- Reordena todos los ejercicios de una rutina; corre con los permisos del usuario (RLS aplica).
create or replace function public.reorder_routine_exercises(p_routine_id uuid, p_ordered_ids uuid[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_current_count integer;
begin
  select count(*) into v_current_count from public.routine_exercises where routine_id = p_routine_id;
  if v_current_count = 0
    or v_current_count <> cardinality(p_ordered_ids)
    or (select count(distinct item) from unnest(p_ordered_ids) as item) <> cardinality(p_ordered_ids)
    or exists (
      select 1 from unnest(p_ordered_ids) as ordered(id)
      where not exists (
        select 1 from public.routine_exercises as current_item
        where current_item.id = ordered.id and current_item.routine_id = p_routine_id
      )
    )
  then
    raise exception 'invalid routine order' using errcode = '22023';
  end if;

  update public.routine_exercises as item
  set position = ordered.ordinality - 1
  from unnest(p_ordered_ids) with ordinality as ordered(id, ordinality)
  where item.id = ordered.id and item.routine_id = p_routine_id;
end;
$$;

revoke execute on function public.reorder_routine_exercises(uuid, uuid[]) from public, anon;
grant execute on function public.reorder_routine_exercises(uuid, uuid[]) to authenticated;

alter table public.exercises enable row level security;
alter table public.routines enable row level security;
alter table public.routine_exercises enable row level security;
revoke all on table public.exercises, public.routines, public.routine_exercises from anon;
-- Las claves y el dueño no se pueden modificar después de crear la fila.
revoke update on table public.exercises, public.routines, public.routine_exercises from authenticated;
grant update (name, muscle_groups, difficulty, notes, video_url, video_path) on public.exercises to authenticated;
grant update (name, description) on public.routines to authenticated;
grant update (position, sets, repetitions, rest_seconds, notes) on public.routine_exercises to authenticated;

do $$
declare
  v_table text;
begin
  foreach v_table in array array['exercises', 'routines', 'routine_exercises'] loop
    execute format(
      'create policy %1$s_select_own on public.%1$s for select to authenticated using ((select auth.uid()) = user_id)',
      v_table);
    execute format(
      'create policy %1$s_insert_own on public.%1$s for insert to authenticated with check ((select auth.uid()) = user_id)',
      v_table);
    execute format(
      'create policy %1$s_update_own on public.%1$s for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)',
      v_table);
    execute format(
      'create policy %1$s_delete_own on public.%1$s for delete to authenticated using ((select auth.uid()) = user_id)',
      v_table);
    execute format(
      'create policy %1$s_require_mfa on public.%1$s as restrictive for all to authenticated using ((select public.mfa_requirement_met())) with check ((select public.mfa_requirement_met()))',
      v_table);
  end loop;
end;
$$;

-- Videos explicativos: bucket privado de 50 MB por archivo; las subidas solo usan URLs firmadas que emite el servidor.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('exercise-videos', 'exercise-videos', false, 52428800, array['video/mp4', 'video/webm', 'video/quicktime']);

create policy exercise_videos_select_own on storage.objects
for select to authenticated
using (bucket_id = 'exercise-videos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy exercise_videos_delete_own on storage.objects
for delete to authenticated
using (bucket_id = 'exercise-videos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy exercise_videos_require_mfa on storage.objects
as restrictive for all to authenticated
using (bucket_id <> 'exercise-videos' or (select public.mfa_requirement_met()))
with check (bucket_id <> 'exercise-videos' or (select public.mfa_requirement_met()));

insert into public.rate_limit_scopes (scope, max_requests, window_seconds, description) values
  ('routines_write', 300, 3600, 'Altas, cambios y bajas de rutinas y ejercicios'),
  ('exercise_video_upload', 10, 3600, 'Solicitudes de subida de videos explicativos');
