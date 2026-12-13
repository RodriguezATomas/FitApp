begin;
create extension if not exists pgtap with schema extensions;
select plan(11);

select is(
  (select max_requests from public.rate_limit_scopes where scope = 'account_delete'),
  3,
  'los intentos de eliminar la cuenta están limitados'
);

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000a7', 'baja-a@example.test'),
  ('00000000-0000-4000-8000-0000000000b7', 'baja-b@example.test');

insert into public.exercises (id, user_id, name) values
  ('a7000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000a7', 'Sentadilla'),
  ('b7000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000b7', 'Sentadilla');
insert into public.routines (id, user_id, name) values
  ('a7000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-0000000000a7', 'Piernas');
insert into public.routine_exercises (user_id, routine_id, exercise_id) values
  ('00000000-0000-4000-8000-0000000000a7', 'a7000000-0000-4000-8000-000000000002', 'a7000000-0000-4000-8000-000000000001');
insert into public.exercise_logs (user_id, exercise_id, performed_on, sets, repetitions) values
  ('00000000-0000-4000-8000-0000000000a7', 'a7000000-0000-4000-8000-000000000001', '2026-12-01', 3, 10);
insert into public.calendar_events (user_id, title, starts_at, ends_at) values
  ('00000000-0000-4000-8000-0000000000a7', 'Clase', '2026-12-20 10:00+00', '2026-12-20 11:00+00');
insert into public.paper_routines (user_id, title, routine_date, width, height, size_bytes) values
  ('00000000-0000-4000-8000-0000000000a7', 'Papel', '2026-12-01', 100, 100, 1000);

set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000a7","role":"authenticated","aal":"aal1"}';
select ok(public.consume_rate_limit('account_delete'), 'el primer intento de baja está permitido');
reset role;

-- Eliminar el usuario de Auth (lo que hace la API de administración) debe borrar todos sus datos.
delete from auth.users where id = '00000000-0000-4000-8000-0000000000a7';

select is((select count(*) from public.profiles where id = '00000000-0000-4000-8000-0000000000a7'), 0::bigint, 'se borra el perfil');
select is((select count(*) from public.exercises where user_id = '00000000-0000-4000-8000-0000000000a7'), 0::bigint, 'se borran los ejercicios');
select is((select count(*) from public.routines where user_id = '00000000-0000-4000-8000-0000000000a7'), 0::bigint, 'se borran las rutinas');
select is((select count(*) from public.routine_exercises where user_id = '00000000-0000-4000-8000-0000000000a7'), 0::bigint, 'se borran los ejercicios de las rutinas');
select is((select count(*) from public.exercise_logs where user_id = '00000000-0000-4000-8000-0000000000a7'), 0::bigint, 'se borran los registros de progreso');
select is((select count(*) from public.calendar_events where user_id = '00000000-0000-4000-8000-0000000000a7'), 0::bigint, 'se borran los eventos del calendario');
select is((select count(*) from public.paper_routines where user_id = '00000000-0000-4000-8000-0000000000a7'), 0::bigint, 'se borran las rutinas en papel');
select is((select count(*) from public.rate_limit_counters where user_id = '00000000-0000-4000-8000-0000000000a7'), 0::bigint, 'se borran los contadores de uso');
select is((select count(*) from public.exercises where user_id = '00000000-0000-4000-8000-0000000000b7'), 1::bigint, 'los datos de otros usuarios no se tocan');

select * from finish();
rollback;
