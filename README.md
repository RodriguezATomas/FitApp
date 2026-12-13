# FitApp

Aplicación web adaptable (celular, tableta y computadora) para organizar entrenamientos: rutinas y ejercicios, progreso de cargas, calendario de clases, recordatorios, imágenes de rutinas en papel y un asistente de IA.

> Estado: en desarrollo. La aplicación **no** fue sometida a una revisión de seguridad independiente y no debe considerarse lista para producción hasta completarla (ver [docs/SECURITY.md](docs/SECURITY.md)).

## Módulos

| Módulo                                                                                                      | Estado                                                    |
| ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Cuenta: registro con verificación, recuperación, cambio de contraseña, 2FA, sesiones, perfil y zona horaria | Implementado                                              |
| Rutinas y ejercicios (con videos por enlace o subidos)                                                      | Implementado                                              |
| Progreso con gráfico accesible                                                                              | Implementado                                              |
| Calendario (mes y semana) y recordatorios dentro de la app                                                  | Implementado; los avisos con la app cerrada (Web Push) no |
| Imágenes de rutinas en papel (vista previa, título, fecha, almacenamiento privado)                          | Implementado                                              |
| Asistente de IA (requiere `ANTHROPIC_API_KEY`) y eliminación de cuenta                                      | Implementado; el asistente se probó con una API simulada  |

## Tecnologías

- [Next.js 16](https://nextjs.org) (App Router, Server Actions) + TypeScript + Tailwind CSS 4
- [Supabase](https://supabase.com): Auth (correo, verificación, 2FA TOTP), Postgres con RLS y Storage privado
- Zod para validación compartida entre cliente y servidor
- Vitest (unidades) y pgTAP (políticas y funciones de la base)

## Requisitos

- Node.js 22 o superior
- Docker Desktop (para Supabase local)

## Puesta en marcha local

```bash
npm install
cp supabase/.env.example supabase/.env   # configuración de la CLI de Supabase (correo por SMTP opcional)
npm run db:start          # levanta Supabase local (Postgres, Auth, Storage, Mailpit)
cp .env.example .env.local
npx supabase status       # copiá NEXT_PUBLIC_SUPABASE_URL, la clave publishable y la secreta a .env.local
npm run db:reset          # aplica migraciones
npm run dev               # http://localhost:3000
```

Los correos de verificación y recuperación se ven en Mailpit: http://127.0.0.1:54324. Para recibirlos en tu casilla real (por ejemplo, Gmail), configurá SMTP en `supabase/.env` como indica [docs/SETUP.md](docs/SETUP.md#correos-reales-en-local-smtp).

Para usar el asistente de IA, agregá `ANTHROPIC_API_KEY` a `.env.local` (ver [docs/SETUP.md](docs/SETUP.md#asistente-de-ia-anthropic)). Sin ella, el resto de la app funciona igual.

## Scripts

| Script                                    | Qué hace                                                        |
| ----------------------------------------- | --------------------------------------------------------------- |
| `npm run dev`                             | Servidor de desarrollo                                          |
| `npm run build` / `npm start`             | Compilación y servidor de producción                            |
| `npm run lint` / `npm run typecheck`      | ESLint y TypeScript                                             |
| `npm run format` / `npm run format:check` | Prettier                                                        |
| `npm test`                                | Pruebas unitarias (Vitest)                                      |
| `npm run db:test`                         | Pruebas de RLS y funciones SQL (pgTAP, requiere Supabase local) |
| `npm run db:types`                        | Regenera `src/shared/supabase/database.types.ts`                |
| `npm run verify`                          | Formato, lint, tipos, pruebas y build                           |

## Integración continua

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) corre en GitHub Actions en cada push y pull request a `develop` y `test` (y a mano desde la pestaña **Actions**). Tiene dos trabajos:

- **Formato, lint, tipos, pruebas y build**: `npm ci` y `npm run verify`.
- **Pruebas de la base (pgTAP)**: levanta Supabase local en el runner (aplica todas las migraciones) y corre `npm run db:test`.

No usa secretos: la clave de Anthropic y la secreta de Supabase no hacen falta para estas pruebas.

## Documentación

- [Arquitectura y modelo de datos](docs/ARCHITECTURE.md)
- [Configuración de servicios externos](docs/SETUP.md)
- [Seguridad y privacidad](docs/SECURITY.md)

## Flujo de ramas

`main` solo contiene el README. El trabajo se hace en `feature/<modulo>` (desde `develop`), se integra y prueba en `test`, y lo estable llega a `develop`.
