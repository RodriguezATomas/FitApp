# Configuración de servicios

## Variables de entorno

Ver [`.env.example`](../.env.example). Reglas:

- Solo las variables con prefijo `NEXT_PUBLIC_` llegan al navegador. Nunca pongas secretos con ese prefijo.
- `.env.local` está ignorado por Git. En producción, cargá las variables en el panel del proveedor de hosting.

## Supabase local

```bash
cp supabase/.env.example supabase/.env   # la CLI lo lee al iniciar (correo por SMTP, ver abajo)
npm run db:start     # primera vez descarga las imágenes de Docker
npx supabase status  # URL, clave publishable y clave secreta locales
npm run db:reset     # aplica migraciones y seed
npm run db:test      # pruebas pgTAP
```

Servicios locales: API `http://127.0.0.1:54321`, Studio `http://127.0.0.1:54323`, Mailpit `http://127.0.0.1:54324`.

## Correos reales en local (SMTP)

Por defecto (`SMTP_ENABLED=false` en `supabase/.env`), Supabase local entrega todos los correos a Mailpit y ninguno llega a una casilla real. Para recibirlos en tu correo, configurá un servidor SMTP. Con Gmail:

1. En tu cuenta de Google, activá la **verificación en dos pasos** (es requisito para el paso siguiente).
2. Creá una **contraseña de aplicación** en https://myaccount.google.com/apppasswords (por ejemplo, con el nombre "FitApp local"). Google la muestra una sola vez: son 16 letras.
3. Completá `supabase/.env` (está ignorado por Git; nunca lo subas):

   ```bash
   SMTP_ENABLED=true
   SMTP_HOST=smtp.gmail.com
   SMTP_USER=tu-direccion@gmail.com
   SMTP_PASS=la-contraseña-de-aplicación-sin-espacios
   SMTP_ADMIN_EMAIL=tu-direccion@gmail.com
   ```

4. Reiniciá Supabase para que tome los cambios. Los datos se conservan; Mailpit se vacía.

   ```bash
   npx supabase stop
   npx supabase start
   ```

Tené en cuenta:

- Los enlaces de los correos apuntan a `http://localhost:3000`: abrilos en la misma computadora donde corre FitApp, no en el celular.
- Supabase local permite hasta 10 correos por hora (`auth.rate_limit.email_sent`) y Gmail tiene su propio límite diario. Si un correo no aparece, revisá la carpeta de spam.
- Para volver a Mailpit, poné `SMTP_ENABLED=false` y reiniciá Supabase.
- Si falta algún dato con `SMTP_ENABLED=true`, `supabase start` falla e indica cuál. Para revisarlo antes: `npx supabase config validate --resolve-env`.
- La contraseña de aplicación da acceso para enviar correo desde tu cuenta: si deja de usarse o se expone, revocala en la misma página de Google.
- Gmail sirve para probar. En producción conviene un proveedor de correo transaccional con dominio propio (ver el punto 6 de [Supabase Auth (producción)](#supabase-auth-producción)).

## Supabase en la nube (producción)

1. Crear un proyecto en https://supabase.com/dashboard y elegir una región cercana a los usuarios.
2. Vincular y aplicar migraciones:
   ```bash
   npx supabase login
   npx supabase link --project-ref <ref-del-proyecto>
   npx supabase db push
   ```
3. En **Project Settings → API Keys** copiar la clave _publishable_ (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) y la _secret_ (`SUPABASE_SECRET_KEY`, solo servidor).
4. Las secciones de cada módulo (Auth, Storage, notificaciones, IA) indican la configuración adicional.

## Storage: videos de ejercicios

La migración `20261213120200_routines.sql` crea el bucket privado `exercise-videos` (50 MB por archivo; `video/mp4`, `video/webm` y `video/quicktime`) con sus políticas. No hace falta crearlo a mano.

- La subida necesita `SUPABASE_SECRET_KEY` en el servidor para emitir URLs firmadas. Si falta, la pantalla de edición lo indica y solo se pueden usar enlaces.
- Verificá en **Storage → Settings** que el límite global de tamaño de archivo del proyecto sea de al menos 50 MB (en el plan gratuito el máximo es 50 MB).
- Para cambiar el límite, actualizá en conjunto `file_size_limit` del bucket (nueva migración) y `VIDEO_MAX_BYTES` / `VIDEO_MAX_MEGABYTES` en `src/modules/routines/constants.ts`.

## Asistente de IA (Anthropic)

1. Crear una clave en la consola de Anthropic (https://platform.claude.com → **API Keys**).
2. Cargarla como `ANTHROPIC_API_KEY` en `.env.local` (local) o en el panel del hosting (producción). Nunca con prefijo `NEXT_PUBLIC_`.
3. Recomendado: definir un límite de gasto mensual para la clave en la consola de Anthropic.
4. Reiniciar el servidor. Sin la clave, la sección **Asistente** muestra que no está configurado.

El modelo y los límites están en `src/modules/assistant/constants.ts` y en la migración `20261213120700_assistant.sql`.

## Respaldos

- Supabase en la nube hace respaldos automáticos según el plan contratado (diarios o con recuperación a un punto en el tiempo). Revisá en **Database → Backups** qué incluye tu plan y cuánto tiempo se conservan.
- Los archivos de Storage (videos e imágenes) no forman parte del respaldo de la base: si los necesitás, configurá una copia aparte.
- Si restaurás un respaldo, las cuentas eliminadas después de esa fecha vuelven a existir: borralas de nuevo desde **Authentication → Users**.

## Supabase Auth (producción)

En **Authentication** del panel de Supabase:

1. **URL Configuration**: _Site URL_ = URL pública de la app (igual a `NEXT_PUBLIC_SITE_URL`). Agregá esa URL con `/**` en _Redirect URLs_.
2. **Sign In / Providers → Email**: activar _Confirm email_ y _Secure password change_. Desactivar proveedores que no uses.
3. **Password security**: longitud mínima **10** y requisito _letters and digits_ (coinciden con la validación del cliente en `src/modules/auth/constants.ts`). En planes pagos, activar **leaked password protection** (HaveIBeenPwned).
4. **Multi-Factor**: habilitar **TOTP** (enroll y verify).
5. **Emails → Templates**: copiar el contenido de `supabase/templates/*.html` en _Confirm signup_, _Reset password_, _Change email_ y _Reauthentication_. Los enlaces usan `{{ .SiteURL }}/auth/confirm?token_hash=…`.
6. **SMTP**: configurar un proveedor SMTP propio (el servidor de correo incluido tiene límites muy bajos y no es apto para producción).
7. **Rate limits**: revisar los límites por IP de registro, ingreso, verificación y envío de correos.
8. **Sessions** (planes pagos): considerar _time-box_ e _inactivity timeout_.

### CAPTCHA opcional (Cloudflare Turnstile)

1. Crear un sitio en Cloudflare Turnstile y obtener la clave pública y la secreta.
2. En Supabase: **Authentication → Attack Protection → CAPTCHA**, proveedor _Turnstile_, pegar la clave **secreta**.
3. En la app: `NEXT_PUBLIC_TURNSTILE_SITE_KEY` con la clave **pública**. La CSP agrega `challenges.cloudflare.com` a `frame-src` solo cuando la variable existe.

Activá ambas partes juntas: si Supabase exige CAPTCHA y la app no tiene la clave pública, nadie podrá ingresar.

### Pérdida del dispositivo de 2FA

Si una persona pierde su único dispositivo, un administrador puede eliminar el factor desde **Authentication → Users → (usuario) → MFA factors** luego de verificar su identidad por otro medio. Por eso la app recomienda registrar un dispositivo de respaldo.
