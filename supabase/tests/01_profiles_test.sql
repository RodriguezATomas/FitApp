begin;
create extension if not exists pgtap with schema extensions;
select plan(10);

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-4000-8000-0000000000a1', 'perfil-a@example.test', '{"time_zone":"America/Argentina/Buenos_Aires"}'),
  ('00000000-0000-4000-8000-0000000000b1', 'perfil-b@example.test', '{"time_zone":"Zona/Inventada"}');

select is(
  (select time_zone from public.profiles where id = '00000000-0000-4000-8000-0000000000a1'),
  'America/Argentina/Buenos_Aires',
  'el registro crea el perfil con la zona horaria del navegador'
);
select is(
  (select time_zone from public.profiles where id = '00000000-0000-4000-8000-0000000000b1'),
  'UTC',
  'una zona horaria inválida se reemplaza por UTC'
);

set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000a1","role":"authenticated","aal":"aal1"}';

select is((select count(*) from public.profiles), 1::bigint, 'solo ve su propio perfil');
select lives_ok(
  $$ update public.profiles set display_name = 'Ana' where id = '00000000-0000-4000-8000-0000000000a1' $$,
  'puede actualizar su nombre'
);
update public.profiles set display_name = 'Intruso' where id = '00000000-0000-4000-8000-0000000000b1';
select throws_ok(
  $$ update public.profiles set time_zone = 'Zona/Inventada' where id = '00000000-0000-4000-8000-0000000000a1' $$,
  '22023', null, 'rechaza zonas horarias inválidas'
);
select throws_ok(
  $$ insert into public.profiles (id) values ('00000000-0000-4000-8000-0000000000c1') $$,
  '42501', null, 'no puede crear perfiles directamente'
);
select throws_ok(
  $$ delete from public.profiles $$, '42501', null, 'no puede borrar perfiles directamente'
);

reset role;
select is(
  (select display_name from public.profiles where id = '00000000-0000-4000-8000-0000000000b1'),
  null, 'no pudo modificar el perfil ajeno'
);

insert into auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
values (gen_random_uuid(), '00000000-0000-4000-8000-0000000000a1', 'Teléfono', 'totp', 'verified', now(), now());

set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000a1","role":"authenticated","aal":"aal1"}';
select is((select count(*) from public.profiles), 0::bigint, 'con 2FA activo, una sesión aal1 no accede a datos');

set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000a1","role":"authenticated","aal":"aal2"}';
select is((select count(*) from public.profiles), 1::bigint, 'con 2FA verificado en la sesión (aal2) accede');

select * from finish();
rollback;
