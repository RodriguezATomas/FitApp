-- Límite de intentos de eliminar la cuenta.
insert into public.rate_limit_scopes (scope, max_requests, window_seconds, description) values
  ('account_delete', 3, 3600, 'Intentos de eliminar la cuenta');
