# Informe de pruebas

Fecha: 21/12/2026 · Entorno: contenedor Linux, Node 22, PostgreSQL 16, Chromium (Playwright), build de producción (`next build` + `next start`).

## Resultado resumido
| Suite | Comando | Resultado |
|---|---|---|
| Tipos TypeScript | `npm run typecheck` | Sin errores |
| Build de producción | `npm run build` | Correcto (33 rutas) |
| Unitarias (simuladores, evaluación, gamificación, Hotmart, permisos) | `npm test` | 38 correctas |
| Integración con PostgreSQL (acceso, matrícula por compra, intentos, límite de intentos, finalización, certificado, XP idempotente) | `npm test` | 8 correctas (total 46/46) |
| E2E navegador (flujo alumno, laboratorio, permisos, panel admin, móvil) | `node tests/e2e/run.mjs` | 38/38 |
| E2E certificado (emisión, PDF, verificación pública, protección) | `node tests/e2e/certificado.mjs` | 6/6 |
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
6. Antes de estas pruebas: efecto `setState` durante render en el simulador, helper de polímetro confuso, ilustraciones con solapes (corregidos y revisados visualmente).

## Lo que NO se ha probado (límites)
- **Hotmart real**: solo eventos simulados por nosotros; el formato del payload real no está verificado.
- **Despliegue público**: no existe; solo ejecución local.
- **Navegadores distintos de Chromium**, Safari/iOS real y dispositivos físicos; solo emulación móvil 390 px.
- **Voz de la clase** (Web Speech API): depende de las voces del navegador; no verificable en el entorno headless.
- **Subida de vídeo/PDF por el administrador** y creación de preguntas desde la UI: implementadas y comprobadas por tipos y revisión, sin test E2E propio.
- Carga/rendimiento, auditoría de accesibilidad WCAG, pruebas de penetración.
- El contenido normativo no se ha contrastado con el BOE (acceso bloqueado en el entorno).
