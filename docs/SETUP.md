# Configuración de servicios

## Variables de entorno

Ver [`.env.example`](../.env.example). Reglas:

- Solo las variables con prefijo `NEXT_PUBLIC_` llegan al navegador. Nunca pongas secretos con ese prefijo.
- `.env.local` está ignorado por Git. En producción, cargá las variables en el panel del proveedor de hosting.

## Supabase local

```bash
npm run db:start     # primera vez descarga las imágenes de Docker
npx supabase status  # URL, clave publishable y clave secreta locales
npm run db:reset     # aplica migraciones y seed
npm run db:test      # pruebas pgTAP
```

Servicios locales: API `http://127.0.0.1:54321`, Studio `http://127.0.0.1:54323`, Mailpit `http://127.0.0.1:54324`.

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
