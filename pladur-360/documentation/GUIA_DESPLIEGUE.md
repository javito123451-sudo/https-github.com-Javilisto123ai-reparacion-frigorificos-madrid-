# Guía de despliegue (NO realizado)

> La academia **no está desplegada**. Esta guía describe cómo hacerlo; nadie debe afirmar que está publicada hasta ejecutarla.

## Arquitectura necesaria
Next.js es una aplicación Node con servidor (rutas API, cookies, PostgreSQL, ficheros subidos): requiere un hosting con Node persistente
o contenedor (Render, Railway, Fly.io, VPS) y una base PostgreSQL gestionada (Neon, Render Postgres, Supabase DB…).

## Variables de entorno de producción
| Variable | Valor |
|---|---|
| `DATABASE_URL` | cadena de conexión con SSL de tu PostgreSQL |
| `SESSION_SECRET` | ≥ 32 bytes aleatorios, único por entorno |
| `ENROLLMENT_MODE` | `hotmart` (solo compradores) — `open` es solo demo |
| `HOTMART_HOTTOK`, `HOTMART_PRODUCT_ID` | de tu cuenta Hotmart |
| `HOTMART_TEST_MODE` | `false` |
| `STORAGE_DIR` | volumen persistente (los PDF/PPTX/vídeos subidos). En hosting sin disco persistente, migrar a almacenamiento de objetos (S3/R2) — pendiente |
| `INSECURE_COOKIES` | **no definir** (las cookies serán `Secure`, requiere HTTPS) |

## Pasos
1. Crear la BD y ejecutar `npm run db:migrate` (NO `db:reset` en producción: borra datos).
2. Ejecutar el seed una vez (`npm run db:seed`) y **cambiar o eliminar de inmediato los usuarios de prueba**; crear el administrador real.
3. `npm run build && npm start` detrás de HTTPS.
4. Verificar `/api/health`, login, descarga de un material y `npm run test:e2e` contra un entorno de staging (nunca contra producción).
5. Apuntar el webhook de Hotmart a `https://<dominio>/api/hotmart/webhook` (ver `GUIA_HOTMART.md`).

## Copias de seguridad y operación
Backups diarios de PostgreSQL y del volumen de subidas; rotación de `SESSION_SECRET` invalida sesiones; `users.token_version` permite cerrar sesiones por usuario.
