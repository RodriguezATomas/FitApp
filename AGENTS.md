<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Convenciones de FitApp

- Código en inglés; textos de interfaz en `src/i18n/messages/<locale>/`; comentarios en español, de una línea y solo para explicar un porqué.
- Cada módulo de `src/modules/<modulo>/` expone `index.ts` (API segura para cliente) y `server.ts` (API solo servidor). Las constantes del módulo viven en su `constants.ts`.
- Las páginas y Server Actions solo validan, delegan al servicio del módulo y responden.
- Toda tabla nueva lleva `user_id`, RLS activado, políticas por usuario y la política restrictiva de 2FA (`public.mfa_requirement_met()`), con pruebas pgTAP en `supabase/tests/`.
- Antes de integrar: `npm run verify` y `npm run db:test`.
- Commits: `tipo(área): descripción en español`.
