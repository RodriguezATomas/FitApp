# Arquitectura

## Visión general

```
Navegador ──HTTPS──> Next.js (proxy: CSP + renovación de sesión)
   │                    ├─ Server Components (lecturas)
   │                    ├─ Server Actions (escrituras validadas con Zod)
   │                    └─ Route Handlers (cron, endpoints puntuales)
   │                              │ sesión del usuario (cookies)
   └──── Supabase Auth ◄──────────┼──► Supabase Postgres (RLS por usuario)
         (registro, login, 2FA)   └──► Supabase Storage (buckets privados)
```

- **Autenticación**: los flujos de cuenta (registro, login, 2FA) se ejecutan desde el navegador contra Supabase Auth para que sus límites por IP y CAPTCHA apliquen a cada persona y no al servidor. La sesión se guarda en cookies (`@supabase/ssr`) y el `proxy` la renueva en cada navegación.
- **Autorización**: cada consulta del servidor usa la sesión del usuario, por lo que Postgres aplica RLS. La clave secreta (que omite RLS) solo se usa en tareas de sistema documentadas.
- **Validación**: los esquemas Zod de cada módulo se usan en el cliente (atributos HTML y mensajes) y se vuelven a aplicar en cada Server Action; la base agrega restricciones `CHECK`.
- **CSP**: el `proxy` genera un nonce por solicitud. Por eso `cacheComponents` está desactivado y las vistas se renderizan de forma dinámica.

## Flujos de cuenta

| Flujo                       | Implementación                                                                                                                                                   |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Registro                    | `supabase.auth.signUp` desde el navegador; Supabase exige confirmar el correo antes de emitir una sesión                                                         |
| Confirmación y recuperación | El correo apunta a `/auth/confirm?token_hash=…`; la verificación (`verifyOtp`) se ejecuta al tocar un botón, así los escáneres de enlaces no consumen el token   |
| Ingreso                     | `signInWithPassword`; si el usuario tiene 2FA, se redirige a `/login/mfa` hasta alcanzar `aal2`                                                                  |
| 2FA                         | TOTP (apps de autenticación). Alta con QR y clave manual; se recomienda un segundo dispositivo de respaldo                                                       |
| Cambio de contraseña        | `updateUser`; si la sesión no es reciente, Supabase pide un código enviado por correo (`reauthenticate`)                                                         |
| Sesiones                    | Cierre en este dispositivo o en todos (`signOut({ scope: "global" })`)                                                                                           |
| Protección de rutas         | El `proxy` redirige de forma optimista; el layout privado vuelve a verificar con `requireUser` (sesión + `aal2` si corresponde) y RLS aplica la regla definitiva |

## Estructura de carpetas

```
src/
  app/                 Rutas (controladores finos: validan, delegan y responden)
  i18n/                Diccionarios por idioma (es) y utilidades de idioma
  modules/<modulo>/    Dominio: constants, types, schemas, service, actions, components
    index.ts           API segura para el cliente
    server.ts          API solo servidor (servicios con `server-only`)
  shared/              Configuración, seguridad, clientes de Supabase, UI y utilidades comunes
  proxy.ts             CSP con nonce y renovación de sesión
supabase/
  migrations/          Esquema, RLS, funciones y buckets (una migración por módulo)
  tests/               Pruebas pgTAP de políticas y funciones
docs/                  Arquitectura, configuración y seguridad
```

## Modelo de datos

Todas las tablas de usuario tienen `user_id → auth.users(id) on delete cascade`, RLS activado, políticas `select/insert/update/delete` limitadas a `auth.uid() = user_id` y una política **restrictiva** que exige `aal2` cuando el usuario tiene 2FA verificado (`public.mfa_requirement_met()`).

| Tabla                                       | Propósito                                                                                                                              |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `rate_limit_scopes` / `rate_limit_counters` | Límites de solicitudes por usuario y ámbito, configurados solo en la base                                                              |
| `profiles`                                  | Nombre visible y zona horaria IANA (validada). Se crea con un trigger al registrarse; el usuario solo puede editar columnas permitidas |

Las tablas de cada módulo se documentan en la sección correspondiente a medida que se incorporan.

## Decisiones

| Decisión                                        | Motivo                                                                                                           |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Supabase como proveedor de Auth, base y Storage | Servicio mantenido con verificación de correo, 2FA TOTP, RLS y almacenamiento privado; evita criptografía propia |
| Server Actions para escrituras                  | Protección CSRF integrada (comparación de `Origin`) y validación en el servidor                                  |
| Límites de solicitudes en Postgres              | Sin servicios extra; los valores viven en `rate_limit_scopes` y el cliente no puede elegirlos                    |
| Diccionarios tipados en `src/i18n`              | Interfaz en español preparada para agregar idiomas sin dependencias extra                                        |
