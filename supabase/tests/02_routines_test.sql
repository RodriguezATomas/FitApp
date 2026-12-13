begin;
create extension if not exists pgtap with schema extensions;
select plan(24);

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000a2', 'rutinas-a@example.test'),
  ('00000000-0000-4000-8000-0000000000b2', 'rutinas-b@example.test');

select is(
  (select public from storage.buckets where id = 'exercise-videos'),
  false,
  'el bucket de videos es privado'
);
select is(
  (select count(*) from public.rate_limit_scopes where scope in ('routines_write', 'exercise_video_upload')),
  2::bigint,
  'existen los límites de uso del módulo'
);

insert into storage.objects (bucket_id, name, owner_id) values
  ('exercise-videos', '00000000-0000-4000-8000-0000000000a2/11111111-1111-4111-8111-111111111111/a.mp4', '00000000-0000-4000-8000-0000000000a2'),
  ('exercise-videos', '00000000-0000-4000-8000-0000000000b2/22222222-2222-4222-8222-222222222222/b.mp4', '00000000-0000-4000-8000-0000000000b2');

set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000a2","role":"authenticated","aal":"aal1"}';

select lives_ok(
  $$ insert into public.exercises (id, name, muscle_groups, difficulty) values
       ('a0000000-0000-4000-8000-000000000001', 'Sentadilla', '{quadriceps,glutes}', 'intermediate'),
       ('a0000000-0000-4000-8000-000000000002', 'Plancha', '{core}', 'beginner'),
       ('a0000000-0000-4000-8000-000000000003', 'Remo', '{back}', null) $$,
  'crea ejercicios propios'
);
select lives_ok(
  $$ insert into public.routines (id, name) values ('a1000000-0000-4000-8000-000000000001', 'Piernas') $$,
  'crea una rutina propia'
);
select lives_ok(
  $$ insert into public.routine_exercises (id, routine_id, exercise_id, sets, repetitions, rest_seconds) values
       ('a2000000-0000-4000-8000-000000000001', 'a1000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 4, 10, 90) $$,
  'agrega un ejercicio a la rutina'
);
insert into public.routine_exercises (id, routine_id, exercise_id) values
  ('a2000000-0000-4000-8000-000000000002', 'a1000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002'),
  ('a2000000-0000-4000-8000-000000000003', 'a1000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000003');
select results_eq(
  $$ select position from public.routine_exercises order by position $$,
  array[0, 1, 2],
  'asigna posiciones consecutivas al agregar'
);
select lives_ok(
  $$ select public.reorder_routine_exercises('a1000000-0000-4000-8000-000000000001', array[
       'a2000000-0000-4000-8000-000000000003', 'a2000000-0000-4000-8000-000000000001', 'a2000000-0000-4000-8000-000000000002'
     ]::uuid[]) $$,
  'reordena los ejercicios de la rutina'
);
select results_eq(
  $$ select id from public.routine_exercises order by position $$,
  array['a2000000-0000-4000-8000-000000000003', 'a2000000-0000-4000-8000-000000000001', 'a2000000-0000-4000-8000-000000000002']::uuid[],
  'el nuevo orden queda guardado'
);
select throws_ok(
  $$ select public.reorder_routine_exercises('a1000000-0000-4000-8000-000000000001', array[
       'a2000000-0000-4000-8000-000000000001', 'a2000000-0000-4000-8000-000000000001', 'a2000000-0000-4000-8000-000000000002'
     ]::uuid[]) $$,
  '22023', null, 'rechaza un orden con elementos repetidos'
);
select throws_ok(
  $$ insert into public.exercises (name, muscle_groups) values ('Inventado', '{alas}') $$,
  '23514', null, 'rechaza grupos musculares desconocidos'
);
select throws_ok(
  $$ insert into public.exercises (name, video_url) values ('Inseguro', 'http://example.com/video') $$,
  '23514', null, 'rechaza URLs de video sin HTTPS'
);
select throws_ok(
  $$ update public.routines set user_id = '00000000-0000-4000-8000-0000000000b2' $$,
  '42501', null, 'no puede cambiar el dueño de una rutina'
);
select is(
  (select count(*) from storage.objects where bucket_id = 'exercise-videos'),
  1::bigint,
  'solo ve los videos de su carpeta'
);
select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values
       ('exercise-videos', '00000000-0000-4000-8000-0000000000a2/a0000000-0000-4000-8000-000000000001/directo.mp4') $$,
  '42501', null, 'no puede subir videos sin una URL firmada por el servidor'
);

set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000b2","role":"authenticated","aal":"aal1"}';

select is((select count(*) from public.exercises), 0::bigint, 'otro usuario no ve los ejercicios ajenos');
select is((select count(*) from public.routine_exercises), 0::bigint, 'otro usuario no ve los ejercicios de rutinas ajenas');
insert into public.exercises (id, name) values ('b0000000-0000-4000-8000-000000000001', 'Propio de B');
select throws_ok(
  $$ insert into public.routine_exercises (routine_id, exercise_id) values
       ('a1000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001') $$,
  '23503', null, 'no puede agregar ejercicios a una rutina ajena'
);
select throws_ok(
  $$ insert into public.routines (user_id, name) values ('00000000-0000-4000-8000-0000000000a2', 'Intrusa') $$,
  '42501', null, 'no puede crear filas a nombre de otro usuario'
);
select throws_ok(
  $$ select public.reorder_routine_exercises('a1000000-0000-4000-8000-000000000001', array['a2000000-0000-4000-8000-000000000001']::uuid[]) $$,
  '22023', null, 'no puede reordenar una rutina ajena'
);
update public.routines set name = 'Hackeada';
delete from public.exercises where id = 'a0000000-0000-4000-8000-000000000001';

set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000a2","role":"authenticated","aal":"aal1"}';

select is(
  (select name from public.routines where id = 'a1000000-0000-4000-8000-000000000001'),
  'Piernas',
  'los cambios de otro usuario no afectan la rutina'
);
select lives_ok(
  $$ delete from public.exercises where id = 'a0000000-0000-4000-8000-000000000001' $$,
  'puede eliminar un ejercicio propio'
);
select is(
  (select count(*) from public.routine_exercises),
  2::bigint,
  'al eliminar un ejercicio se quita de sus rutinas'
);

reset role;
insert into auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
values (gen_random_uuid(), '00000000-0000-4000-8000-0000000000a2', 'Teléfono', 'totp', 'verified', now(), now());
set local role authenticated;

select is((select count(*) from public.routines), 0::bigint, 'con 2FA activa, una sesión aal1 no ve rutinas');
set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000a2","role":"authenticated","aal":"aal2"}';
select is((select count(*) from public.routines), 1::bigint, 'con 2FA verificada ve sus rutinas');

select * from finish();
rollback;
