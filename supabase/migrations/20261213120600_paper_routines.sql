-- Imágenes de rutinas en papel: título y fecha en la tabla; la imagen y su miniatura en un bucket privado.

create table public.paper_routines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  routine_date date not null check (routine_date between date '2000-01-01' and date '2100-12-31'),
  width integer not null check (width between 1 and 4096),
  height integer not null check (height between 1 and 4096),
  size_bytes integer not null check (size_bytes between 1 and 10485760),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index paper_routines_user_date_idx
  on public.paper_routines (user_id, routine_date desc, created_at desc);

create trigger paper_routines_set_updated_at before update on public.paper_routines
for each row execute function public.set_updated_at();

alter table public.paper_routines enable row level security;
revoke all on table public.paper_routines from anon;
revoke update on table public.paper_routines from authenticated;
grant update (title, routine_date) on public.paper_routines to authenticated;

create policy paper_routines_select_own on public.paper_routines
for select to authenticated using ((select auth.uid()) = user_id);
create policy paper_routines_insert_own on public.paper_routines
for insert to authenticated with check ((select auth.uid()) = user_id);
create policy paper_routines_update_own on public.paper_routines
for update to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy paper_routines_delete_own on public.paper_routines
for delete to authenticated using ((select auth.uid()) = user_id);
create policy paper_routines_require_mfa on public.paper_routines
as restrictive for all to authenticated
using ((select public.mfa_requirement_met())) with check ((select public.mfa_requirement_met()));

-- Solo el servidor sube archivos, después de validar y volver a codificar la imagen; el usuario puede leer y borrar los suyos.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('paper-routines', 'paper-routines', false, 10485760, array['image/webp']);

create policy paper_routines_files_select_own on storage.objects
for select to authenticated
using (bucket_id = 'paper-routines' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy paper_routines_files_delete_own on storage.objects
for delete to authenticated
using (bucket_id = 'paper-routines' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy paper_routines_files_require_mfa on storage.objects
as restrictive for all to authenticated
using (bucket_id <> 'paper-routines' or (select public.mfa_requirement_met()))
with check (bucket_id <> 'paper-routines' or (select public.mfa_requirement_met()));

insert into public.rate_limit_scopes (scope, max_requests, window_seconds, description) values
  ('paper_routine_upload', 20, 3600, 'Subidas de imágenes de rutinas en papel'),
  ('paper_routines_write', 300, 3600, 'Cambios y bajas de imágenes de rutinas en papel');
