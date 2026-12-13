begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

insert into auth.users (id, email)
values ('00000000-0000-4000-8000-000000000001', 'base-a@example.test');
insert into public.rate_limit_scopes (scope, max_requests, window_seconds)
values ('test_scope', 2, 3600);

set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated","aal":"aal1"}';

select ok(public.consume_rate_limit('test_scope'), 'primera solicitud permitida');
select ok(public.consume_rate_limit('test_scope'), 'segunda solicitud permitida');
select ok(not public.consume_rate_limit('test_scope'), 'tercera solicitud bloqueada por el límite');
select throws_ok($$ select public.consume_rate_limit('unknown_scope') $$, '22023', null, 'ámbito desconocido rechazado');
select throws_ok($$ select * from public.rate_limit_counters $$, '42501', null, 'sin acceso directo a contadores');
select ok(public.mfa_requirement_met(), 'sin 2FA verificado alcanza aal1');

reset role;
set local role anon;
select throws_ok($$ select public.consume_rate_limit('test_scope') $$, '42501', null, 'anon no puede consumir límites');

select * from finish();
rollback;
