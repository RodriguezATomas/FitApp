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
- Correo saliente: en local va a Mailpit salvo que se configure un SMTP en `supabase/.env` (ignorado por Git). Con un SMTP real, ese proveedor (por ejemplo, Google) recibe la dirección y el contenido de cada correo, incluidos los enlaces de un solo uso.
- 2FA TOTP opcional y recomendada. Si está activa, una política **restrictiva** en cada tabla exige `aal2`: una sesión que solo validó la contraseña no puede leer ni escribir datos.
- Cambio de contraseña con reautenticación por correo cuando la sesión no es reciente.
- Mensajes que no revelan si un correo está registrado (registro y recuperación).
- Redirecciones posteriores al ingreso limitadas a rutas internas (`getSafeRedirectPath`), para evitar redirecciones abiertas.
- Los flujos de cuenta se ejecutan desde el navegador para que los límites por IP de Supabase Auth y el CAPTCHA se apliquen a cada persona.
- Las vistas privadas y las Server Actions verifican la sesión con el servidor de Auth (`getUser`): si la persona cerró sesión en todos los dispositivos o eliminó su cuenta, el acceso termina en la siguiente solicitud. El `proxy` solo valida la firma del JWT para redirigir rápido; en las páginas de invitado confirma la sesión con Auth y borra las cookies inválidas.
- El servidor decide si falta el segundo factor con `public.mfa_requirement_met()` (JWT verificado y factores guardados en Auth), no con los datos de usuario de la cookie, que el navegador puede modificar.

## Rutinas, ejercicios y videos

- Cada Server Action valida con Zod, exige sesión con la 2FA cumplida (`getAuthorizedUser`) y consume el límite `routines_write` (300 escrituras por hora) antes de escribir.
- Los IDs de las rutas se validan como UUID; un ID inválido, inexistente o ajeno muestra la misma página "no encontrada".
- Videos por enlace: solo HTTPS y sin credenciales en la URL. Los únicos iframes permitidos por la CSP (`frame-src`) son `youtube-nocookie.com` y `player.vimeo.com`, con `sandbox` y `referrerpolicy` estricta.
- Videos subidos: bucket privado con límite de tamaño y tipos MIME en Storage, URLs de subida firmadas emitidas solo por el servidor (límite `exercise_video_upload`: 10 por hora), verificación de la firma real del archivo y URLs de lectura firmadas por 1 hora. Al eliminar un ejercicio se borra su carpeta completa.

## Progreso

- Las Server Actions validan con Zod, exigen sesión con la 2FA cumplida y consumen el límite `progress_write` (300 escrituras por hora).
- La fecha se valida contra el "hoy" de la zona horaria del usuario en el cliente y en el servidor; la base rechaza fechas futuras con un trigger. La clave foránea compuesta impide registrar progreso en ejercicios ajenos y `exercise_id` no se puede cambiar después de crear el registro.
- La página muestra un aviso visible: los registros y gráficos no son consejo médico ni un plan de entrenamiento. La app no pide datos de salud (peso corporal, medidas ni condiciones médicas).

## Perfil, calendario y recordatorios

- Las Server Actions validan con Zod, exigen sesión con la 2FA cumplida y consumen sus límites: `profile_write` (30 cambios por hora) y `calendar_write` (300 escrituras por hora, incluida la confirmación de recordatorios).
- La zona horaria se valida en el cliente, en el servidor (`Intl`) y en la base (`pg_timezone_names`).
- La base valida duración (fin posterior al inicio y como máximo 24 horas), rango de fechas y anticipación del recordatorio. `remind_at` lo calcula un trigger: el usuario no puede escribirlo (sin permiso de `update` sobre la columna) y la hora de confirmación la pone el servidor (`now()`).
- La clave foránea compuesta `(routine_id, user_id)` impide vincular un evento con una rutina ajena; si se borra la rutina, el evento queda sin rutina.
- `GET /api/reminders` exige sesión (401 sin ella), devuelve solo título y horarios de los eventos del usuario (RLS) y responde con `Cache-Control: private, no-store`.
- Avisos del navegador: el permiso se pide solo ante un clic. El aviso muestra el título del evento, que puede verse en la pantalla bloqueada según la configuración del sistema. El service worker no guarda datos ni hace solicitudes: solo enfoca o abre FitApp al tocar el aviso, y únicamente en rutas del mismo origen.
- Los avisos no están garantizados: llegan solo con FitApp abierta, pueden demorarse hasta un minuto y dependen del permiso del navegador. Los recordatorios pendientes siempre se ven dentro de la app.

## Rutinas en papel

- Validación en el cliente y en el servidor: título, fecha (2000–2100), tipo declarado (JPG, PNG o WebP) y tamaño (10 MB). El servidor además verifica la firma real del archivo y lo decodifica con `sharp`: un archivo que no es imagen, está dañado o supera los 50 megapíxeles se rechaza sin guardarse.
- Lo que se guarda es una imagen nueva en WebP, sin metadatos: se eliminan la ubicación GPS, la fecha y el modelo del dispositivo que suelen traer las fotos del teléfono.
- Bucket privado con tipo (`image/webp`) y tamaño limitados en Storage. Los usuarios no pueden subir archivos directamente (sin política `insert`): solo el servidor, después de procesarlos. Pueden leer y borrar únicamente su carpeta, con la política restrictiva de 2FA.
- Las imágenes se muestran con URLs firmadas de 1 hora, válidas solo para ese archivo. El navegador puede conservar en caché imágenes ya vistas en ese dispositivo hasta que la caché venza.
- Límites: `paper_routine_upload` (20 subidas por hora) y `paper_routines_write` (300 cambios y bajas por hora).
- Eliminación: se borran la imagen y la miniatura de Storage y luego el registro. Los respaldos de Supabase pueden conservar copias según su política de retención.
- El límite de envío de 11 MB se aplica a todas las Server Actions, no solo a la subida. El servidor lee el cuerpo antes de verificar la sesión, por lo que los límites de tamaño y de solicitudes del proveedor de hosting siguen siendo necesarios.

## Asistente de IA

- La clave de Anthropic solo existe en el servidor: no tiene prefijo `NEXT_PUBLIC_`, no está en el repositorio y el navegador nunca la recibe. La llamada al proveedor sale del servidor.
- Abuso, volumen y costo: 15 consultas por hora y 40 por día por usuario; consultas de hasta 1000 caracteres; historial de hasta 3 intercambios y 8000 caracteres por mensaje; respuestas de hasta 4096 tokens; 60 s de espera. No hay un tope global de gasto en la app: configurá un límite de gasto para la clave en la consola de Anthropic.
- Privacidad: antes de escribir se avisa que la consulta se envía a Anthropic y se pide no incluir datos personales ni de salud. Las rutinas solo se envían si la persona marca la casilla en esa consulta, con una explicación de qué campos salen. No se envían el correo, el nombre, las notas, el progreso, los eventos ni las imágenes, y FitApp no guarda las conversaciones.
- Salud: las respuestas se etiquetan como generadas por IA, con el aviso de que pueden tener errores y no reemplazan a un profesional. Las instrucciones del modelo prohíben diagnósticos y tratamientos y piden derivar a un profesional cuando corresponde, pero un modelo puede no cumplirlas siempre.
- Inyección de instrucciones: las rutinas se envían como datos entre etiquetas y sin los signos `<` y `>`; el historial lo valida el servidor (roles alternados, tamaño). Una persona solo puede alterar su propia conversación.
- Las respuestas se muestran como texto plano escapado por React, nunca como HTML.
- Los errores del proveedor se registran con su tipo y estado, sin la consulta ni la respuesta.

## Respaldos, retención y eliminación de cuenta

- Retención: los datos se guardan mientras exista la cuenta. No hay borrado automático por inactividad.
- Eliminación de cuenta (**Cuenta → Datos y cuenta**): exige 2FA cumplida, un ingreso de hace menos de 15 minutos y escribir el correo. Se borran los videos y las imágenes de Storage, el usuario de Auth y, en cascada, todas sus filas y sesiones (verificado con pgTAP en `07_account_deletion_test.sql`).
- Respaldos: los respaldos automáticos dependen del plan de Supabase y pueden conservar copias de una cuenta eliminada hasta que venzan. Restaurar un respaldo puede recuperar cuentas ya eliminadas: hay que volver a borrarlas después de restaurar. Ver [SETUP.md](SETUP.md#respaldos).

## Datos almacenados

| Dato                                                                          | Dónde                                                                                | Quién accede                                                                |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| Correo, hash de contraseña, factores 2FA, sesiones                            | `auth.*` (Supabase Auth)                                                             | Solo Supabase Auth; la app usa la API de Auth                               |
| Nombre visible y zona horaria                                                 | `public.profiles`                                                                    | Solo el propio usuario (RLS)                                                |
| Ejercicios, rutinas y su orden                                                | `public.exercises`, `public.routines`, `public.routine_exercises`                    | Solo el propio usuario (RLS)                                                |
| Registros de progreso (fecha, cargas, series, repeticiones, notas)            | `public.exercise_logs`                                                               | Solo el propio usuario (RLS)                                                |
| Videos explicativos subidos                                                   | Storage, bucket privado `exercise-videos` (`<user_id>/<exercise_id>/`)               | Solo el propio usuario, mediante URLs firmadas                              |
| Eventos del calendario (título, horarios, lugar, notas, estado, recordatorio) | `public.calendar_events`                                                             | Solo el propio usuario (RLS)                                                |
| Rutinas en papel: título, fecha, ancho, alto y tamaño                         | `public.paper_routines`                                                              | Solo el propio usuario (RLS)                                                |
| Imágenes de rutinas en papel y sus miniaturas (WebP sin metadatos)            | Storage, bucket privado `paper-routines` (`<user_id>/<id>/`)                         | Solo el propio usuario, mediante URLs firmadas                              |
| Consultas al asistente de IA y sus respuestas                                 | Memoria de la pestaña del navegador; se envían a Anthropic para generar la respuesta | La persona; Anthropic según su política de privacidad. FitApp no las guarda |
| Avisos ya mostrados (ID del evento y hora del aviso, máximo 100)              | `localStorage` del navegador                                                         | Solo ese navegador; se borra con los datos del sitio                        |

## Registro de errores

Los errores del servidor se registran sin contraseñas, tokens ni contenido de formularios. Los mensajes al usuario son genéricos para no filtrar detalles internos.

## Dependencias

- `npm audit` sin vulnerabilidades conocidas al momento de agregar cada dependencia.
- Recomendado: activar Dependabot o Renovate en GitHub y revisar `npm audit` antes de cada despliegue.

## Limitaciones conocidas

- No se realizó una auditoría de seguridad externa ni pruebas de penetración.
- Los videos subidos no se transcodifican ni se analizan con antivirus: se verifica la firma del contenedor, no el contenido completo. Se sirven desde el dominio de Supabase Storage, no desde el de la app.
- Si alguien pide una URL de subida y nunca termina el proceso, el archivo queda en su carpeta hasta que elimine el ejercicio. El límite de 10 solicitudes por hora acota ese uso.
- Los avisos con FitApp cerrada (Web Push) no están implementados.
- Las imágenes de rutinas no se analizan con antivirus: se aceptan solo después de decodificarlas y volver a codificarlas como WebP.
- El asistente de IA se probó con un servidor simulado de la API, no con la API real: falta probarlo con una clave propia.
- Las instrucciones de salud del asistente reducen, pero no eliminan, el riesgo de respuestas inadecuadas.
- Tras eliminar una cuenta, un token de acceso ya emitido sigue siendo válido hasta que vence, pero no encuentra datos y la app lo rechaza porque verifica el usuario con Auth en cada vista.
- Cuando la página usa un estado de carga (`loading.tsx`), Next.js responde "no encontrado" con estado HTTP 200 y `noindex`; el contenido nunca se expone.
