begin;
create extension if not exists pgtap with schema extensions;
select plan(18);

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000a4', 'calendario-a@example.test'),
  ('00000000-0000-4000-8000-0000000000b4', 'calendario-b@example.test');
insert into public.routines (id, user_id, name) values
  ('a0000000-0000-4000-8000-000000000041', '00000000-0000-4000-8000-0000000000a4', 'Piernas'),
  ('b0000000-0000-4000-8000-000000000041', '00000000-0000-4000-8000-0000000000b4', 'Espalda');

select is(
  (select count(*) from public.rate_limit_scopes where scope = 'calendar_write'),
  1::bigint,
  'existe el límite de uso del módulo'
);

set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000a4","role":"authenticated","aal":"aal1"}';

select lives_ok(
  $$ insert into public.calendar_events (id, title, starts_at, ends_at, routine_id, reminder_minutes_before) values
       ('a4000000-0000-4000-8000-000000000001', 'Clase de spinning', '2026-12-20 21:00+00', '2026-12-20 22:00+00',
        'a0000000-0000-4000-8000-000000000041', 30),
       ('a4000000-0000-4000-8000-000000000002', 'Pileta', '2026-12-21 12:00+00', '2026-12-21 13:00+00', null, null) $$,
  'crea eventos propios, con rutina y recordatorio opcionales'
);
select is(
  (select remind_at from public.calendar_events where id = 'a4000000-0000-4000-8000-000000000001'),
  '2026-12-20 20:30+00'::timestamptz,
  'la base calcula la hora del recordatorio'
);
select throws_ok(
  $$ insert into public.calendar_events (title, starts_at, ends_at) values
       ('Al revés', '2026-12-20 21:00+00', '2026-12-20 20:00+00') $$,
  '23514', null, 'rechaza eventos que terminan antes de empezar'
);
select throws_ok(
  $$ insert into public.calendar_events (title, starts_at, ends_at) values
       ('Demasiado largo', '2026-12-20 21:00+00', '2026-12-22 21:00+00') $$,
  '23514', null, 'rechaza eventos de más de 24 horas'
);
select throws_ok(
  $$ insert into public.calendar_events (title, starts_at, ends_at, reminder_minutes_before) values
       ('Aviso imposible', '2026-12-20 21:00+00', '2026-12-20 22:00+00', 20000) $$,
  '23514', null, 'rechaza una anticipación fuera de rango'
);
select throws_ok(
  $$ insert into public.calendar_events (title, starts_at, ends_at, routine_id) values
       ('Rutina ajena', '2026-12-20 21:00+00', '2026-12-20 22:00+00', 'b0000000-0000-4000-8000-000000000041') $$,
  '23503', null, 'no puede enlazar una rutina ajena'
);
select throws_ok(
  $$ update public.calendar_events set remind_at = now() $$,
  '42501', null, 'no puede escribir la hora del recordatorio a mano'
);

update public.calendar_events set reminder_acknowledged_at = '2000-01-01'
where id = 'a4000000-0000-4000-8000-000000000001';
select ok(
  (select reminder_acknowledged_at > '2026-01-01' from public.calendar_events
   where id = 'a4000000-0000-4000-8000-000000000001'),
  'la confirmación del recordatorio usa la hora del servidor'
);
update public.calendar_events set starts_at = '2026-12-20 22:00+00', ends_at = '2026-12-20 23:00+00'
where id = 'a4000000-0000-4000-8000-000000000001';
select is(
  (select array[remind_at::text, coalesce(reminder_acknowledged_at::text, 'null')] from public.calendar_events
   where id = 'a4000000-0000-4000-8000-000000000001'),
  array['2026-12-20 21:30:00+00', 'null'],
  'al cambiar la hora se recalcula el recordatorio y vuelve a avisarse'
);
update public.calendar_events set status = 'cancelled' where id = 'a4000000-0000-4000-8000-000000000001';
select is(
  (select remind_at from public.calendar_events where id = 'a4000000-0000-4000-8000-000000000001'),
  null::timestamptz,
  'un evento cancelado no tiene recordatorio'
);
update public.calendar_events set status = 'pending' where id = 'a4000000-0000-4000-8000-000000000001';
select is(
  (select remind_at from public.calendar_events where id = 'a4000000-0000-4000-8000-000000000001'),
  '2026-12-20 21:30+00'::timestamptz,
  'al reactivarlo vuelve el recordatorio'
);

set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000b4","role":"authenticated","aal":"aal1"}';

select is((select count(*) from public.calendar_events), 0::bigint, 'otro usuario no ve eventos ajenos');
delete from public.calendar_events;
update public.calendar_events set title = 'Cambiado';

set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000a4","role":"authenticated","aal":"aal1"}';

select is(
  (select title from public.calendar_events where id = 'a4000000-0000-4000-8000-000000000001'),
  'Clase de spinning',
  'los cambios de otro usuario no afectan los eventos'
);

reset role;
insert into auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
values (gen_random_uuid(), '00000000-0000-4000-8000-0000000000a4', 'Teléfono', 'totp', 'verified', now(), now());
set local role authenticated;

select is((select count(*) from public.calendar_events), 0::bigint, 'con 2FA activa, una sesión aal1 no ve eventos');
set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000a4","role":"authenticated","aal":"aal2"}';
select is((select count(*) from public.calendar_events), 2::bigint, 'con 2FA verificada ve sus eventos');

delete from public.routines where id = 'a0000000-0000-4000-8000-000000000041';
select is(
  (select array[title, coalesce(routine_id::text, 'null'), user_id::text] from public.calendar_events
   where id = 'a4000000-0000-4000-8000-000000000001'),
  array['Clase de spinning', 'null', '00000000-0000-4000-8000-0000000000a4'],
  'al eliminar la rutina el evento se conserva sin ella'
);
select lives_ok(
  $$ delete from public.calendar_events where id = 'a4000000-0000-4000-8000-000000000002' $$,
  'puede eliminar un evento propio'
);

select * from finish();
rollback;
