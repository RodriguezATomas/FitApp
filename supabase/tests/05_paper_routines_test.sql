begin;
create extension if not exists pgtap with schema extensions;
select plan(14);

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000a5', 'papel-a@example.test'),
  ('00000000-0000-4000-8000-0000000000b5', 'papel-b@example.test');

select is(
  (select public from storage.buckets where id = 'paper-routines'),
  false,
  'el bucket de imágenes es privado'
);
select is(
  (select allowed_mime_types from storage.buckets where id = 'paper-routines'),
  array['image/webp'],
  'el bucket solo acepta las imágenes que vuelve a codificar el servidor'
);
select is(
  (select count(*) from public.rate_limit_scopes where scope in ('paper_routine_upload', 'paper_routines_write')),
  2::bigint,
  'existen los límites de uso del módulo'
);

insert into storage.objects (bucket_id, name, owner_id) values
  ('paper-routines', '00000000-0000-4000-8000-0000000000a5/a5000000-0000-4000-8000-000000000001/image.webp', '00000000-0000-4000-8000-0000000000a5'),
  ('paper-routines', '00000000-0000-4000-8000-0000000000b5/b5000000-0000-4000-8000-000000000001/image.webp', '00000000-0000-4000-8000-0000000000b5');

set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000a5","role":"authenticated","aal":"aal1"}';

select lives_ok(
  $$ insert into public.paper_routines (id, title, routine_date, width, height, size_bytes) values
       ('a5000000-0000-4000-8000-000000000001', 'Rutina del gimnasio', '2026-12-13', 1200, 1600, 250000) $$,
  'guarda los datos de una imagen propia'
);
select throws_ok(
  $$ insert into public.paper_routines (title, routine_date, width, height, size_bytes) values
       ('', '2026-12-13', 100, 100, 1000) $$,
  '23514', null, 'rechaza un título vacío'
);
select throws_ok(
  $$ insert into public.paper_routines (title, routine_date, width, height, size_bytes) values
       ('Muy vieja', '1999-12-31', 100, 100, 1000) $$,
  '23514', null, 'rechaza fechas fuera del rango permitido'
);
select throws_ok(
  $$ update public.paper_routines set size_bytes = 1 where id = 'a5000000-0000-4000-8000-000000000001' $$,
  '42501', null, 'no puede cambiar los datos del archivo'
);
select lives_ok(
  $$ update public.paper_routines set title = 'Rutina de piernas', routine_date = '2026-12-14'
     where id = 'a5000000-0000-4000-8000-000000000001' $$,
  'puede cambiar el título y la fecha'
);
select is(
  (select count(*) from storage.objects where bucket_id = 'paper-routines'),
  1::bigint,
  'solo ve los archivos de su carpeta'
);
select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values
       ('paper-routines', '00000000-0000-4000-8000-0000000000a5/a5000000-0000-4000-8000-000000000001/directo.webp') $$,
  '42501', null, 'no puede subir archivos sin pasar por el servidor'
);

set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000b5","role":"authenticated","aal":"aal1"}';

select is((select count(*) from public.paper_routines), 0::bigint, 'otro usuario no ve imágenes ajenas');
update public.paper_routines set title = 'Ajena' where id = 'a5000000-0000-4000-8000-000000000001';
delete from public.paper_routines where id = 'a5000000-0000-4000-8000-000000000001';

reset role;
select is(
  (select title from public.paper_routines where id = 'a5000000-0000-4000-8000-000000000001'),
  'Rutina de piernas',
  'otro usuario no puede cambiar ni borrar imágenes ajenas'
);

insert into auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
values (gen_random_uuid(), '00000000-0000-4000-8000-0000000000a5', 'Teléfono', 'totp', 'verified', now(), now());
set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000a5","role":"authenticated","aal":"aal1"}';

select is(
  (select count(*) from storage.objects where bucket_id = 'paper-routines'),
  0::bigint,
  'con 2FA activa, una sesión aal1 no ve los archivos'
);
set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000a5","role":"authenticated","aal":"aal2"}';
select is((select count(*) from public.paper_routines), 1::bigint, 'con 2FA verificada ve sus imágenes');

select * from finish();
rollback;
