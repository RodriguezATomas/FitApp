# Seguridad y privacidad

Ninguna aplicación puede garantizar que no será vulnerada. Este documento describe las medidas aplicadas, los datos que se guardan y las limitaciones conocidas. **Antes de publicar en producción se requiere una revisión de seguridad independiente.**

## Medidas transversales

| Riesgo                         | Medida                                                                                                      |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| Acceso a datos de otra persona | RLS en cada tabla (`auth.uid() = user_id`), consultas con la sesión del usuario, IDs UUID                   |
| Robo de sesión mediante XSS    | CSP con nonce y `strict-dynamic`, React escapa contenido, sin `dangerouslySetInnerHTML`                     |
| Clickjacking                   | `frame-ancestors 'none'` y `X-Frame-Options: DENY`                                                          |
| CSRF                           | Server Actions comparan `Origin` con el host; cookies de sesión `SameSite=Lax`                              |
| Inyección SQL                  | Consultas parametrizadas de PostgREST; funciones con `search_path` vacío                                    |
| Abuso de endpoints             | Límites por IP de Supabase Auth y límites por usuario en `consume_rate_limit`                               |
| Exposición de secretos         | Variables solo en el entorno; `.env*` ignorado (excepto `.env.example`); validación de variables al iniciar |
| Tráfico inseguro               | HSTS y `upgrade-insecure-requests` en producción                                                            |

Cabeceras fijas: ver `src/shared/security/constants.ts`. La CSP se arma en `src/shared/security/content-security-policy.ts`.

## Cuenta y autenticación

- Contraseñas: las gestiona Supabase Auth (hash bcrypt); la app nunca las guarda ni las registra. Mínimo 10 caracteres con letras y números, sin contraseñas comunes ni el usuario del correo; máximo 72 (límite de bcrypt).
- Verificación de correo obligatoria antes del primer ingreso.
- 2FA TOTP opcional y recomendada. Si está activa, una política **restrictiva** en cada tabla exige `aal2`: una sesión que solo validó la contraseña no puede leer ni escribir datos.
- Cambio de contraseña con reautenticación por correo cuando la sesión no es reciente.
- Mensajes que no revelan si un correo está registrado (registro y recuperación).
- Redirecciones posteriores al ingreso limitadas a rutas internas (`getSafeRedirectPath`), para evitar redirecciones abiertas.
- Los flujos de cuenta se ejecutan desde el navegador para que los límites por IP de Supabase Auth y el CAPTCHA se apliquen a cada persona.

## Datos almacenados

| Dato                                               | Dónde                    | Quién accede                                  |
| -------------------------------------------------- | ------------------------ | --------------------------------------------- |
| Correo, hash de contraseña, factores 2FA, sesiones | `auth.*` (Supabase Auth) | Solo Supabase Auth; la app usa la API de Auth |
| Nombre visible y zona horaria                      | `public.profiles`        | Solo el propio usuario (RLS)                  |

## Registro de errores

Los errores del servidor se registran sin contraseñas, tokens ni contenido de formularios. Los mensajes al usuario son genéricos para no filtrar detalles internos.

## Dependencias

- `npm audit` sin vulnerabilidades conocidas al momento de agregar cada dependencia.
- Recomendado: activar Dependabot o Renovate en GitHub y revisar `npm audit` antes de cada despliegue.

## Limitaciones conocidas

- No se realizó una auditoría de seguridad externa ni pruebas de penetración.
