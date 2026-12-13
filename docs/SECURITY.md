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

## Registro de errores

Los errores del servidor se registran sin contraseñas, tokens ni contenido de formularios. Los mensajes al usuario son genéricos para no filtrar detalles internos.

## Dependencias

- `npm audit` sin vulnerabilidades conocidas al momento de agregar cada dependencia.
- Recomendado: activar Dependabot o Renovate en GitHub y revisar `npm audit` antes de cada despliegue.

## Limitaciones conocidas

- No se realizó una auditoría de seguridad externa ni pruebas de penetración.
