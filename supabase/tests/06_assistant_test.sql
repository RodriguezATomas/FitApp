begin;
create extension if not exists pgtap with schema extensions;
select plan(3);

select is(
  (select max_requests from public.rate_limit_scopes where scope = 'assistant_message'),
  15,
  'el asistente admite 15 consultas por hora'
);
select is(
  (select window_seconds from public.rate_limit_scopes where scope = 'assistant_daily'),
  86400,
  'el asistente tiene además un límite diario'
);

insert into auth.users (id, email) values ('00000000-0000-4000-8000-0000000000a6', 'asistente@example.test');
set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000a6","role":"authenticated","aal":"aal1"}';
select ok(public.consume_rate_limit('assistant_message'), 'la primera consulta al asistente está permitida');

select * from finish();
rollback;
