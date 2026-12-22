# PLADUR 360 — Academia digital de sistemas de placa de yeso laminado (PYL)

> *Aprende a construir. Domina cada detalle.*

MVP funcional de una academia online: campus del alumno, panel de administración, laboratorio virtual 3D,
exámenes con corrección en servidor, progreso, gamificación, certificados privados de finalización e integración
(en modo prueba) con Hotmart.

**Estado honesto:** funciona en local y está probado (13 tests unitarios + 105 comprobaciones e2e). **NO está desplegado
en Internet, NO hay pagos reales configurados y el contenido técnico NO ha sido revisado por un profesional.**
Ver `documentation/ESTADO_Y_PENDIENTES.md` antes de comercializar nada.

## Arranque rápido
```bash
cp .env.example .env.local        # y edita SESSION_SECRET (openssl rand -hex 32)
npm install
npm run db:reset                  # crea tablas y siembra curso, módulo 1, fichas demo y usuarios de prueba
npm run build && npm start        # http://localhost:3360
```
Usuarios de prueba (solo desarrollo): `admin@pladur360.test` / `Admin-Pladur360!`, `profesor@pladur360.test` / `Profe-Pladur360!`,
`alumno@pladur360.test` / `Alumno-Pladur360!`.

Detalle: `documentation/GUIA_INSTALACION.md`.

## Estructura
| Carpeta | Contenido |
|---|---|
| `app/` | Next.js (App Router): landing, campus, admin, API |
| `components/` | UI, diagramas SVG, escenas 3D (React Three Fiber), laboratorio |
| `lib/` | Auth, BD, corrección, gamificación, calculadora, Hotmart |
| `database/` | `schema.sql` |
| `courses/` | Contenido del curso en TypeScript (fuente de verdad del seed) |
| `brand/`, `assets/` | Logo, isotipo, portadas, diagramas (SVG+PNG) |
| `manuales/`, `presentaciones/`, `evaluaciones/` | PDF manual, PowerPoint, examen, solucionario docente |
| `animaciones/` | Definición de las 12 escenas y guion de vídeo |
| `simuladores/` | Descripción de los 4 simuladores |
| `certificados/` | Plantilla de certificado |
| `notebooklm/` | Paquete para importación MANUAL en NotebookLM |
| `tests/` | `unit/` (vitest) y `e2e/` (API + servidor real) |
| `documentation/` | Guías, informes, capturas |

## Scripts
`npm run dev|build|start`, `npm test`, `npm run test:e2e`, `npm run db:migrate|seed|reset`,
`npm run generate:assets`, `npm run generate:docs`.
