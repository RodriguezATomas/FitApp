begin;
create extension if not exists pgtap with schema extensions;
select plan(14);

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000a3', 'progreso-a@example.test'),
  ('00000000-0000-4000-8000-0000000000b3', 'progreso-b@example.test');
insert into public.exercises (id, user_id, name) values
  ('a0000000-0000-4000-8000-000000000031', '00000000-0000-4000-8000-0000000000a3', 'Press de banca'),
  ('b0000000-0000-4000-8000-000000000031', '00000000-0000-4000-8000-0000000000b3', 'Dominadas');

select is(
  (select count(*) from public.rate_limit_scopes where scope = 'progress_write'),
  1::bigint,
  'existe el límite de uso del módulo'
);

set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000a3","role":"authenticated","aal":"aal1"}';

select lives_ok(
  $$ insert into public.exercise_logs (id, exercise_id, performed_on, weight, weight_unit, sets, repetitions) values
       ('a3000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000031', current_date - 7, 60, 'kg', 4, 8),
       ('a3000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000031', current_date, 145.5, 'lb', 3, 6) $$,
  'registra progreso de un ejercicio propio'
);
select lives_ok(
  $$ insert into public.exercise_logs (exercise_id, performed_on, sets, repetitions) values
       ('a0000000-0000-4000-8000-000000000031', current_date, 3, 12) $$,
  'el peso es opcional para ejercicios con peso corporal'
);
select throws_ok(
  $$ insert into public.exercise_logs (exercise_id, performed_on, weight, sets, repetitions) values
       ('a0000000-0000-4000-8000-000000000031', current_date, 0, 3, 10) $$,
  '23514', null, 'rechaza un peso de cero'
);
select throws_ok(
  $$ insert into public.exercise_logs (exercise_id, performed_on, sets, repetitions) values
       ('a0000000-0000-4000-8000-000000000031', current_date, 0, 10) $$,
  '23514', null, 'rechaza series fuera de rango'
);
select throws_ok(
  $$ insert into public.exercise_logs (exercise_id, performed_on, sets, repetitions) values
       ('a0000000-0000-4000-8000-000000000031', current_date + 5, 3, 10) $$,
  '22023', null, 'rechaza fechas futuras'
);
select throws_ok(
  $$ insert into public.exercise_logs (exercise_id, performed_on, sets, repetitions) values
       ('b0000000-0000-4000-8000-000000000031', current_date, 3, 10) $$,
  '23503', null, 'no puede registrar progreso en un ejercicio ajeno'
);
select throws_ok(
  $$ update public.exercise_logs set exercise_id = 'b0000000-0000-4000-8000-000000000031' $$,
  '42501', null, 'no puede mover registros a otro ejercicio'
);
select lives_ok(
  $$ update public.exercise_logs set weight = 62.5, notes = 'Mejor técnica'
     where id = 'a3000000-0000-4000-8000-000000000001' $$,
  'puede corregir un registro propio'
);

set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000b3","role":"authenticated","aal":"aal1"}';

select is((select count(*) from public.exercise_logs), 0::bigint, 'otro usuario no ve registros ajenos');
delete from public.exercise_logs;
update public.exercise_logs set weight = 1;

set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000a3","role":"authenticated","aal":"aal1"}';

select is(
  (select weight from public.exercise_logs where id = 'a3000000-0000-4000-8000-000000000001'),
  62.5::numeric,
  'los cambios de otro usuario no afectan los registros'
);

reset role;
insert into auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
values (gen_random_uuid(), '00000000-0000-4000-8000-0000000000a3', 'Teléfono', 'totp', 'verified', now(), now());
set local role authenticated;

select is((select count(*) from public.exercise_logs), 0::bigint, 'con 2FA activa, una sesión aal1 no ve registros');
set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000a3","role":"authenticated","aal":"aal2"}';
select is((select count(*) from public.exercise_logs), 3::bigint, 'con 2FA verificada ve sus registros');

delete from public.exercises where id = 'a0000000-0000-4000-8000-000000000031';
select is((select count(*) from public.exercise_logs), 0::bigint, 'al eliminar el ejercicio se eliminan sus registros');

select * from finish();
rollback;
