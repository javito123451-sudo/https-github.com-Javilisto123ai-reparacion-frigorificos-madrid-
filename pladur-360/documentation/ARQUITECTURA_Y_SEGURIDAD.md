# Arquitectura técnica y seguridad

## Stack
Next.js 16 (App Router) · React 19 · TypeScript · Tailwind 4 · PostgreSQL (`pg`, SQL directo) · React Three Fiber/drei/three · zod · bcryptjs · jose.

## Datos (`database/schema.sql`)
users · courses · modules · lessons · lesson_assets · questions · enrollments · lesson_progress · quiz_attempts · points_ledger · badges_earned ·
certificates · system_sheets · hotmart_events · audit_log · rate_limits · lab_events.
Contenido: `courses/*.ts` → `scripts/seed.ts` → BD; los activos (PDF/PPTX) se copian a `storage/uploads` y se registran.

## Flujos clave
- **Lección completa** = animación vista (si la tiene) + lectura + actividad (si la tiene) + test de lección ≥ 70 %. El examen final de módulo + todas las lecciones habilitan el certificado.
- **Corrección** solo en servidor (`lib/grading.ts`); `GET /api/quiz` nunca envía `answer` ni `explanation` (test e2e lo verifica).
- **Gamificación** con libro de puntos idempotente (`UNIQUE(user_id, reason_key)`): repetir no duplica puntos.
- **Calculadora** (`lib/calculator.ts`): función pura alimentada por fichas; un dato `null` = «no documentado» → la línea no se calcula.
- **Animación 3D**: 12 escenas (`animaciones/tabique.ts`), cotas visuales; no afirma separaciones ni espesores.

## Seguridad implementada
| Medida | Dónde |
|---|---|
| Contraseñas bcrypt (coste 12); política ≥ 10 caracteres con letras y números | `lib/auth.ts`, registro |
| Sesión JWT HS256 en cookie httpOnly, SameSite=Lax, `Secure` en producción; `token_version` para invalidar | `lib/auth.ts` |
| Control de acceso en servidor por rol (administrador / profesor / alumno) y por matrícula | `lib/http.ts` `api()`, layouts |
| Comprobación de mismo origen en peticiones que modifican datos | `lib/http.ts` |
| Limitación de intentos persistente (login, registro) | tabla `rate_limits` |
| Descarga de materiales solo con matrícula activa; guarda contra path traversal | `/api/assets/[id]` |
| Validación zod de toda entrada; consultas parametrizadas (sin SQL concatenado con datos de usuario) | rutas API |
| Cabeceras de seguridad (nosniff, X-Frame-Options, Referrer-Policy…) | `next.config.ts` |
| Webhook Hotmart: token en comparación de tiempo constante + idempotencia | `lib/hotmart.ts` |
| Auditoría de acciones sensibles | `audit_log` |
| Solo un administrador puede marcar «revisada» una lección o «verificar» una ficha (con documento fuente) | rutas admin |
| Ninguna clave en el frontend; secretos solo en variables de entorno | `.env.*` fuera de git |

## Limitaciones de seguridad conocidas (pendientes)
- Sin recuperación de contraseña por correo ni verificación de correo (falta proveedor de email; p. ej. Resend).
- Sin 2FA; sin CSP estricta; sin escaneo de subidas (se valida tipo/tamaño, no malware).
- Rate-limit por IP/correo en BD: adecuado para un MVP, no para ataques distribuidos.
- Almacenamiento de archivos en disco local: hay que migrarlo a almacenamiento de objetos para despliegue multi-instancia.
- No se ha hecho auditoría de seguridad externa ni test de carga.
- Protección de datos (RGPD): faltan textos legales, política de privacidad, exportación/borrado de datos del alumno desde el perfil.
