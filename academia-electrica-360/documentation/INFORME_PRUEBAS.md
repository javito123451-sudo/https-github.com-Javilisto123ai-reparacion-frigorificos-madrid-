# Informe de pruebas

Fecha: 21/12/2026 · Entorno: contenedor Linux, Node 22, PostgreSQL 16, Chromium (Playwright), build de producción (`next build` + `next start`).

## Resultado resumido
| Suite | Comando | Resultado |
|---|---|---|
| Tipos TypeScript | `npm run typecheck` | Sin errores |
| Build de producción | `npm run build` | Correcto (33 rutas) |
| Unitarias (simuladores, evaluación, gamificación, Hotmart, permisos) | `npm test` | 38 correctas |
| Validación del contenido publicado (esquemas, solución coherente de cada pregunta, ilustraciones, recursos y glosario de las 4 lecciones) | `npm test` | 25 correctas |
| Integración con PostgreSQL (acceso, matrícula por compra, compra que no pisa matrícula de admin, intentos, límite, finalización, certificado, XP idempotente) | `npm test` | 9 correctas (total 72/72) |
| E2E navegador (flujo alumno, laboratorio, permisos, panel admin, móvil) | `node tests/e2e/run.mjs` | 38/38 |
| E2E certificado (emisión, PDF, verificación pública, protección) | `node tests/e2e/certificado.mjs` | 6/6 |
| E2E lecciones 1.2–1.4 (carga, todas las diapositivas e ilustraciones, descargas, enlaces a examen) | `node tests/e2e/lecciones.mjs` | 14/14 |
| Endpoint Hotmart con eventos generados localmente | `node tests/e2e/webhook.mjs` | 6/6 |

Capturas en `tests/e2e/screens/` (registro, campus, curso, clase, examen, resultado, progreso, laboratorio ×4, administración, certificados, verificación y 5 capturas móviles 390 px). Resultado de la última ejecución en `tests/e2e/resultado.json`.

## Qué cubren los E2E (criterios de aceptación)
Registro de alumno · acceso al curso · lección 1 · presentación (15 diapositivas) · apuntes · descarga de 3 materiales (PDF válidos) · actividad y examen con corrección instantánea y explicaciones · progreso persistente tras recargar · simulador de Ohm (12 V / 48 Ω = 0,25 A) · reto validado en servidor · alumno sin acceso a `/admin` · descarga sin sesión rechazada (401) · certificado ajeno (403) · admin: panel, alumnos, resultado de examen de un alumno, edición de una lección, páginas de resultados/certificados/usuarios/Hotmart/auditoría · profesor sin permiso para Hotmart y usuarios · móvil 390 px sin desbordamiento horizontal.

## Errores encontrados y corregidos durante las pruebas
1. **Build roto**: Tailwind v4 no permite `@apply` sobre clases propias (`.btn`) → estilos base inlinados.
2. **Build roto**: un archivo `"use server"` exportaba una constante (`CHALLENGES`) → movida a `lib/challenges.ts`.
3. Advertencia de Turbopack por acceso dinámico al sistema de archivos en la descarga de recursos → anotado y acotado por lista blanca.
4. Corrección de «identificar componentes» mostraba claves internas (`bulb`, `battery`) → ahora «Símbolo n».
5. El simulador mostraba ruido numérico (1,2e-11 A) en circuitos abiertos → valores < 1 nA / 1 nV se muestran como 0.
6. **Matrícula pisada por una compra** (detectado al añadir las lecciones 1.2–1.4): un evento de compra de prueba cambiaba el origen de una matrícula `admin`/`demo` y un reembolso posterior la revocaba. Ahora una compra no modifica una matrícula activa concedida por el administrador o de demostración (test de integración añadido).
7. **Portadas de las lecciones 2–4** reutilizaban la imagen con el título de la lección 1 → portadas propias.
8. Antes de estas pruebas: efecto `setState` durante render en el simulador, helper de polímetro confuso, ilustraciones con solapes (corregidos y revisados visualmente).

## Lo que NO se ha probado (límites)
- **Hotmart real**: solo eventos simulados por nosotros; el formato del payload real no está verificado.
- **Despliegue público**: no existe; solo ejecución local.
- **Navegadores distintos de Chromium**, Safari/iOS real y dispositivos físicos; solo emulación móvil 390 px.
- **Voz de la clase** (Web Speech API): depende de las voces del navegador; no verificable en el entorno headless.
- **Subida de vídeo/PDF por el administrador** y creación de preguntas desde la UI: implementadas y comprobadas por tipos y revisión, sin test E2E propio.
- Carga/rendimiento, auditoría de accesibilidad WCAG, pruebas de penetración.
- El contenido normativo no se ha contrastado con el BOE (acceso bloqueado en el entorno).


## Actualización: recuperación de contraseña y textos legales
- Integración `reset.test.ts` (5): token de un solo uso, caducidad, hash en BD, política de contraseña, límite 3/hora, cierre de sesiones, sin envío si falta configuración.
- E2E `recuperar.mjs` (8) y `legal.mjs` (9). Totales de la última ejecución: 77 pruebas unitarias/integración y 38 + 6 + 14 + 8 + 9 E2E (más 6 del webhook, que requiere arrancar con token de prueba). **No probado:** el envío real de correo (requiere dominio verificado y clave de Resend del titular).
