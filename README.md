# FitApp

[![CI](https://github.com/RodriguezATomas/FitApp/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/RodriguezATomas/FitApp/actions/workflows/ci.yml)

Aplicación web adaptable (celular, tableta y computadora) para organizar entrenamientos: rutinas y ejercicios, progreso de cargas, calendario de clases, recordatorios, imágenes de rutinas en papel y un asistente de IA.

> Estado: en desarrollo. La aplicación **no** fue sometida a una revisión de seguridad independiente y no debe considerarse lista para producción hasta completarla (ver [Seguridad y privacidad](https://github.com/RodriguezATomas/FitApp/blob/develop/docs/SECURITY.md)).

## Dónde está el código

Esta rama (`main`) solo contiene este README. El código, las migraciones y la documentación están en la rama [`develop`](https://github.com/RodriguezATomas/FitApp/tree/develop):

```bash
git clone --branch develop https://github.com/RodriguezATomas/FitApp.git
```

Los pasos para levantarla en tu computadora están en el [README de `develop`](https://github.com/RodriguezATomas/FitApp/blob/develop/README.md#puesta-en-marcha-local).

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
- GitHub Actions: formato, lint, tipos, pruebas, build y pruebas de la base en cada push a `develop` y `test`

## Documentación

- [Arquitectura y modelo de datos](https://github.com/RodriguezATomas/FitApp/blob/develop/docs/ARCHITECTURE.md)
- [Configuración de servicios externos](https://github.com/RodriguezATomas/FitApp/blob/develop/docs/SETUP.md)
- [Seguridad y privacidad](https://github.com/RodriguezATomas/FitApp/blob/develop/docs/SECURITY.md)

## Flujo de ramas

| Rama               | Uso                                                     |
| ------------------ | ------------------------------------------------------- |
| `main`             | Solo este README                                        |
| `develop`          | Integración del código listo para producción            |
| `test`             | Integración y pruebas antes de pasar a `develop`        |
| `feature/<modulo>` | Desarrollo de cada módulo, creada a partir de `develop` |
