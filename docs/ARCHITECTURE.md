# Arquitectura

## Visión general

```
Navegador ──HTTPS──> Next.js (proxy: CSP + renovación de sesión)
   │                    ├─ Server Components (lecturas)
   │                    ├─ Server Actions (escrituras validadas con Zod)
   │                    └─ Route Handlers (GET /api/reminders)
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

| Tabla                                       | Propósito                                                                                                                                           |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rate_limit_scopes` / `rate_limit_counters` | Límites de solicitudes por usuario y ámbito, configurados solo en la base                                                                           |
| `profiles`                                  | Nombre visible y zona horaria IANA (validada). Se crea con un trigger al registrarse; el usuario solo puede editar columnas permitidas              |
| `exercises`                                 | Biblioteca personal: nombre, grupos musculares (lista cerrada), dificultad, notas y un video (enlace HTTPS **o** archivo subido)                    |
| `routines`                                  | Rutinas del usuario (nombre y descripción)                                                                                                          |
| `routine_exercises`                         | Ejercicios dentro de una rutina con series, repeticiones, descanso (segundos), notas y posición                                                     |
| `exercise_logs`                             | Registros de progreso por ejercicio: fecha, peso opcional con su unidad (kg o lb), series, repeticiones y notas                                     |
| `calendar_events`                           | Eventos del calendario: título, inicio y fin (instantes UTC), lugar, notas, estado (`pending`, `done`, `cancelled`), rutina opcional y recordatorio |
| `paper_routines`                            | Imágenes de rutinas en papel: título, fecha y datos del archivo guardado (ancho, alto y tamaño). Los archivos viven en Storage                      |

Las claves foráneas compuestas `(routine_id, user_id)` y `(exercise_id, user_id)` (también en `exercise_logs` y `calendar_events`) impiden mezclar filas de distintos usuarios aunque una política fallara. Las columnas `id`, `user_id` y `created_at` no se pueden actualizar.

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

### Perfil y zona horaria

- En **Cuenta → Perfil** se edita el nombre visible y la zona horaria IANA. El botón "Usar la zona horaria de este dispositivo" la toma del navegador, pero solo se guarda al confirmar.
- La lista de zonas sale de `Intl.supportedValuesOf("timeZone")` con su desplazamiento actual; el servidor vuelve a validar el nombre con `Intl` y la base con `pg_timezone_names`.
- Cambiar la zona no modifica los datos guardados: los eventos son instantes UTC y se vuelven a mostrar en la zona nueva.

### Calendario y recordatorios

- **Horarios**: el formulario pide fecha y hora "de pared" en la zona del perfil. `zonedDateTimeToInstant` (`src/shared/lib/time-zones.ts`) la convierte a UTC sin librerías: si la hora no existe por el cambio de horario de verano, el formulario la rechaza y pide otra; si existe dos veces, se usa la primera. Un evento dura entre 5 minutos y 24 horas y puede terminar al día siguiente.
- **Vistas**: mes (grilla en pantallas anchas, agenda en celulares) y semana, ambas desde el lunes. Vista y fecha viajan en la URL (`?view=week&date=2026-12-13`); fechas fuera de 2000–2100 vuelven a hoy. Se cargan hasta 500 eventos por período y la página avisa si hay más.
- **Estados**: pendiente, hecho o cancelado. Cancelar pide confirmación y se puede revertir; eliminar pide confirmación y no.
- **Recordatorios**: el usuario elige la anticipación (a la hora del evento, de 5 minutos a 1 día). Un trigger calcula `remind_at` solo para eventos pendientes y reinicia la confirmación cuando cambia el horario, así un evento reprogramado vuelve a avisar.
- **Entrega**: el layout privado incluye un centro de recordatorios que consulta `GET /api/reminders` al navegar, cada 5 minutos con la pestaña visible y al volver a ella, y programa un temporizador hasta el próximo aviso. Muestra los vencidos dentro de la app con "Ver evento" y "Entendido" (confirmación guardada en el servidor).
- **Avisos del navegador**: opcionales. El permiso se pide solo al tocar "Activar avisos". Se muestran mediante un service worker mínimo (`public/sw.js`, solo maneja el clic en el aviso) mientras FitApp esté abierta en alguna pestaña. Para no repetirlos se usan la etiqueta del aviso y una lista local de avisos mostrados (`eventId:remind_at`).
- **No implementado**: avisos con la app cerrada (Web Push). Requiere claves VAPID, guardar suscripciones, un emisor y un planificador; la interfaz no lo promete.

### Rutinas en papel

- **Subida**: una Server Action recibe la imagen (JPG, PNG o WebP de hasta 10 MB). El servidor vuelve a validar título, fecha, tipo y tamaño, consume el límite `paper_routine_upload` y verifica la firma real del archivo (los primeros bytes), no la extensión ni el tipo que declara el navegador.
- **Procesamiento** (`image-processing.ts`, con `sharp`): decodifica la imagen con un tope de 50 megapíxeles, aplica la rotación de la cámara y genera dos WebP nuevos: la imagen (hasta 2560 px por lado) y una miniatura (480 px). Al volver a codificar se descartan los metadatos (EXIF, ubicación GPS, modelo del teléfono) y cualquier contenido que no sea la imagen.
- **Almacenamiento**: bucket privado `paper-routines` (solo `image/webp`, 10 MB) en `<user_id>/<id>/image.webp` y `thumbnail.webp`. Las rutas las arma el servidor a partir del dueño y del ID. Sube los archivos con la clave secreta, porque los usuarios no tienen permiso de escritura en el bucket, y después crea la fila con la sesión del usuario; si algo falla, borra lo subido.
- **Visualización**: miniaturas en una grilla paginada de a 24 y la imagen completa en el detalle, siempre con URLs firmadas de 1 hora generadas con la sesión del usuario. Se usan etiquetas `<img>` comunes porque `next/image` agrega estilos en línea que la CSP bloquea.
- **Edición y borrado**: se pueden cambiar el título y la fecha. Al eliminar, primero se borran los dos archivos (con la sesión del usuario) y después la fila; si falla el borrado de archivos, la imagen sigue listada para reintentar y no quedan archivos huérfanos.
- **Límite de envío**: `experimental.serverActions.bodySizeLimit` y `experimental.proxyClientMaxBodySize` se fijaron en 11 MB (`next.config.ts`) para admitir la imagen; aplican a todas las Server Actions.

### Asistente de IA

- **Configuración**: la clave `ANTHROPIC_API_KEY` vive solo en el entorno del servidor (`src/shared/config/server-env.ts`). Sin ella, la sección muestra que el asistente no está configurado y no ofrece el formulario.
- **Flujo**: el chat (`AssistantChat`) valida la consulta con Zod y llama a la Server Action `askAssistantAction`, que exige sesión con 2FA cumplida, vuelve a validar y delega en `askAssistant`. El servicio consume dos límites (`assistant_message`: 15 por hora; `assistant_daily`: 40 por día) y llama a la API de Mensajes con el SDK oficial (`@anthropic-ai/sdk`).
- **Modelo y parámetros** (`src/modules/assistant/constants.ts`): `claude-opus-5-5` con esfuerzo `low`, hasta 4096 tokens de salida, 60 s de espera y un reintento. Se activa el respaldo del lado del servidor (`fallbacks: "default"`, beta `server-side-fallback-2026-07-01`): si el modelo declina por una política, la API reintenta con otro modelo dentro de la misma llamada.
- **Instrucciones** (`assistant-prompt.ts`): solo entrenamiento; sin diagnósticos, tratamientos ni dosis; derivación a un profesional ante dolor, lesiones, embarazo, medicación o problemas de alimentación, y a atención urgente ante síntomas graves; texto plano; no pedir datos personales.
- **Datos enviados**: la consulta y hasta los últimos 3 intercambios, que guarda el navegador en memoria (no se persisten). Si la persona marca la casilla en esa consulta, se agrega un resumen de hasta 10 rutinas (nombres, grupos musculares, dificultad, series, repeticiones y descanso) entre etiquetas `<rutinas_del_usuario>`; las notas libres nunca se envían y los signos `<` y `>` de los nombres se quitan.
- **Respuesta**: se muestran solo los bloques de texto, como texto plano y con la etiqueta "Generado por IA". Una negativa (`stop_reason: "refusal"`) descarta el texto parcial y muestra un mensaje; si la respuesta llegó al límite de largo, se marca como incompleta.

### Eliminación de cuenta

- **Dónde**: **Cuenta → Datos y cuenta** (`/account/data`), que además resume qué datos se guardan.
- **Requisitos**: sesión con 2FA cumplida, haber ingresado hace menos de 15 minutos (se lee el claim `amr` del JWT verificado con `getClaims`; si no, se ofrece volver a ingresar) y escribir el correo de la cuenta. Límite `account_delete`: 3 intentos por hora. Necesita `SUPABASE_SECRET_KEY`.
- **Orden**: se borran con la clave secreta todos los archivos de la carpeta del usuario en `exercise-videos` y `paper-routines`, después el usuario de Auth (`auth.admin.deleteUser`), lo que borra en cascada todas sus filas y sesiones, y por último se limpian las cookies. Si falla el borrado de archivos, la cuenta sigue intacta y se puede reintentar.

## Decisiones

| Decisión                                                                     | Motivo                                                                                                                                                |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Supabase como proveedor de Auth, base y Storage                              | Servicio mantenido con verificación de correo, 2FA TOTP, RLS y almacenamiento privado; evita criptografía propia                                      |
| Server Actions para escrituras                                               | Protección CSRF integrada (comparación de `Origin`) y validación en el servidor                                                                       |
| Límites de solicitudes en Postgres                                           | Sin servicios extra; los valores viven en `rate_limit_scopes` y el cliente no puede elegirlos                                                         |
| Diccionarios tipados en `src/i18n`                                           | Interfaz en español preparada para agregar idiomas sin dependencias extra                                                                             |
| Biblioteca de ejercicios separada de las rutinas                             | Un mismo ejercicio se reutiliza en varias rutinas y el progreso se registra por ejercicio, no por rutina                                              |
| Gráficos en SVG propio, sin librería                                         | Sin dependencias extra, compatible con la CSP (sin estilos en línea en el HTML) y con control total de la accesibilidad                               |
| Sesión verificada con Auth en cada vista privada                             | Un usuario eliminado o una sesión cerrada en todos los dispositivos pierden el acceso al instante, a cambio de una consulta a Auth por solicitud      |
| Eventos guardados como instantes UTC                                         | La hora de un evento no cambia si el usuario viaja o corrige su zona; la conversión y las reglas del horario de verano se resuelven en un solo lugar  |
| Recordatorios dentro de la app, avisos del navegador solo con la app abierta | Funcionan sin servicios de envío ni credenciales extra; Web Push queda documentado como pendiente para no prometer avisos que no se pueden garantizar |
| Imágenes reprocesadas en el servidor                                         | Garantiza que lo guardado es una imagen real, quita la ubicación y otros metadatos de las fotos y acota el tamaño guardado                            |
| Asistente sin historial guardado                                             | Minimiza los datos personales: la conversación vive solo en el navegador y el servidor no la persiste                                                 |
| Reingreso reciente para eliminar la cuenta                                   | Una sesión robada o un equipo desbloqueado no alcanzan para borrar la cuenta de forma irreversible                                                    |
| Formularios con `useActionState` + envío manual                              | Se valida con Zod en el cliente antes de llamar a la acción y no se pierde lo escrito si el servidor rechaza datos                                    |
