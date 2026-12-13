-- Límite de cambios del perfil (nombre visible y zona horaria).

insert into public.rate_limit_scopes (scope, max_requests, window_seconds, description) values
  ('profile_write', 30, 3600, 'Cambios del perfil');
