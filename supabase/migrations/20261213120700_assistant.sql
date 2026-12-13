-- Límites del asistente de IA: por hora y por día, para acotar abuso y costo.
insert into public.rate_limit_scopes (scope, max_requests, window_seconds, description) values
  ('assistant_message', 15, 3600, 'Consultas al asistente de IA por hora'),
  ('assistant_daily', 40, 86400, 'Consultas al asistente de IA por día');
