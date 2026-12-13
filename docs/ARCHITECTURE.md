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

| Flujo                       | Implementación                                                                                                                                                                                                      |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Registro                    | `supabase.auth.signUp` desde el navegador; Supabase exige confirmar el correo antes de emitir una sesión                                                                                                            |
| Confirmación y recuperación | El correo apunta a `/auth/confirm?token_hash=…`; la verificación (`verifyOtp`) se ejecuta al tocar un botón, así los escáneres de enlaces no consumen el token                                                      |
| Ingreso                     | `signInWithPassword`; si el usuario tiene 2FA, se redirige a `/login/mfa` hasta alcanzar `aal2`                                                                                                                     |
| 2FA                         | TOTP (apps de autenticación). Alta con QR y clave manual; se recomienda un segundo dispositivo de respaldo                                                                                                          |
| Cambio de contraseña        | `updateUser`; si la sesión no es reciente, Supabase pide un código enviado por correo (`reauthenticate`)                                                                                                            |
| Sesiones                    | Cierre en este dispositivo o en todos (`signOut({ scope: "global" })`)                                                                                                                                              |
| Protección de rutas         | El `proxy` redirige de forma optimista (firma del JWT); el layout privado vuelve a verificar con `requireUser` contra el servidor de Auth (sesión vigente + `aal2` si corresponde) y RLS aplica la regla definitiva |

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
| `exercises`                                 | Biblioteca personal: nombre, grupos musculares (lista cerrada), dificultad, notas y un video (enlace HTTPS **o** archivo subido)       |
| `routines`                                  | Rutinas del usuario (nombre y descripción)                                                                                             |
| `routine_exercises`                         | Ejercicios dentro de una rutina con series, repeticiones, descanso (segundos), notas y posición                                        |
| `exercise_logs`                             | Registros de progreso por ejercicio: fecha, peso opcional con su unidad (kg o lb), series, repeticiones y notas                        |

Las claves foráneas compuestas `(routine_id, user_id)` y `(exercise_id, user_id)` (también en `exercise_logs`) impiden mezclar filas de distintos usuarios aunque una política fallara. Las columnas `id`, `user_id` y `created_at` no se pueden actualizar.

### Rutinas y ejercicios

- **Orden**: un trigger agrega cada ejercicio al final; `reorder_routine_exercises(routine_id, ids[])` (`security invoker`, respeta RLS) reescribe el orden completo y valida que la lista coincida exactamente con los ejercicios de la rutina. La unicidad `(routine_id, position)` es diferida para permitir intercambios en una sola sentencia. La interfaz usa botones "Subir/Bajar" accesibles por teclado y devuelve el foco al botón usado.
- **Borrados**: eliminar una rutina borra solo su lista; eliminar un ejercicio lo quita de las rutinas que lo usan (se avisa cuántas antes de confirmar) y borra su carpeta de videos, incluidas subidas sin finalizar.
- **Videos por enlace**: solo se aceptan URLs HTTPS sin credenciales. YouTube y Vimeo se embeben (`youtube-nocookie.com`, `player.vimeo.com?dnt=1`) en iframes con `sandbox`; el resto se muestra como enlace externo con `rel="noopener noreferrer nofollow"`.
- **Videos subidos**: bucket privado `exercise-videos` (50 MB, MP4/WebM/MOV). Flujo:
  1. La Server Action valida tipo y tamaño declarados, verifica que el ejercicio sea del usuario y consume el límite `exercise_video_upload`.
  2. El servidor elige la ruta `<user_id>/<exercise_id>/<uuid>.<ext>` y emite una URL de subida firmada (requiere `SUPABASE_SECRET_KEY`). Los usuarios no tienen política `insert` en el bucket, así que no pueden subir archivos por su cuenta.
  3. El navegador sube el archivo directo a Storage (sin pasar por el servidor de Next).
  4. Otra acción lee los primeros bytes del archivo y verifica la firma real del contenedor (`ftyp` / EBML). Si no es un video, borra el archivo.
  5. La reproducción usa URLs firmadas de 1 hora generadas con la sesión del usuario.

### Progreso

- **Registro**: cada fila es una sesión de un ejercicio (fecha, peso opcional, series, repeticiones y notas). El peso es opcional para ejercicios con el peso corporal y acepta coma o punto decimal.
- **Fecha**: "hoy" se calcula con la zona horaria del perfil (`profiles.time_zone`), no con la del servidor. El formulario y la Server Action rechazan fechas futuras; la base también, con un día de margen porque su fecha es UTC.
- **Medidas**: el gráfico muestra un punto por día con el peso máximo, el volumen (peso × series × repeticiones) o las repeticiones totales. Si hay registros en kg y en lb, se convierten a la unidad del registro con peso más reciente y la página lo avisa.
- **Filtros**: ejercicio, período (30, 90 o 365 días, o todo) y medida viajan en la URL (formulario GET con `next/form`). Se cargan hasta 1000 registros por consulta y el historial se pagina de a 20.
- **Accesibilidad del gráfico**: SVG propio con nombre accesible que resume los datos, cruz de seguimiento y tooltip con puntero o flechas del teclado, lectura en vivo para lectores de pantalla y una tabla con los mismos valores. Los colores salen de `--chart-series` y `--chart-grid` (`globals.css`), validados para modo claro y oscuro.
- **Sin consejos de salud**: la página aclara que los datos son un registro personal y no reemplazan a un profesional; la app no interpreta los valores ni da recomendaciones.

## Decisiones

| Decisión                                         | Motivo                                                                                                                                           |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Supabase como proveedor de Auth, base y Storage  | Servicio mantenido con verificación de correo, 2FA TOTP, RLS y almacenamiento privado; evita criptografía propia                                 |
| Server Actions para escrituras                   | Protección CSRF integrada (comparación de `Origin`) y validación en el servidor                                                                  |
| Límites de solicitudes en Postgres               | Sin servicios extra; los valores viven en `rate_limit_scopes` y el cliente no puede elegirlos                                                    |
| Diccionarios tipados en `src/i18n`               | Interfaz en español preparada para agregar idiomas sin dependencias extra                                                                        |
| Biblioteca de ejercicios separada de las rutinas | Un mismo ejercicio se reutiliza en varias rutinas y el progreso se registra por ejercicio, no por rutina                                         |
| Gráficos en SVG propio, sin librería             | Sin dependencias extra, compatible con la CSP (sin estilos en línea en el HTML) y con control total de la accesibilidad                          |
| Sesión verificada con Auth en cada vista privada | Un usuario eliminado o una sesión cerrada en todos los dispositivos pierden el acceso al instante, a cambio de una consulta a Auth por solicitud |
| Formularios con `useActionState` + envío manual  | Se valida con Zod en el cliente antes de llamar a la acción y no se pierde lo escrito si el servidor rechaza datos                               |
