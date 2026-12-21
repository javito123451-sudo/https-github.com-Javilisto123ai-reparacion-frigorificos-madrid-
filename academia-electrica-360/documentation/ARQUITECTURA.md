# Documentación técnica

## Stack
Next.js 16 (App Router, Server Actions, Turbopack) · React 19 · TypeScript · Tailwind CSS v4 · PostgreSQL · `pg` (SQL plano con migraciones propias) · `zod` · `bcryptjs` · `pdfkit` · `vitest` · Playwright.

## Mapa de carpetas
| Carpeta | Contenido |
|---|---|
| `app/` | Rutas: landing, login/registro, `campus/*` (alumno), `admin/*` (equipo), `api/*` (descargas, vídeo, certificados, webhook Hotmart), `actions/*` (Server Actions). |
| `components/` | UI, reproductor de clase, motor visual de cuestionarios, simuladores (`lab/`), formularios de administración. |
| `lib/` | Acceso a datos, autenticación, permisos, progreso, certificados, Hotmart. |
| `simuladores/` | Lógica física pura y probada: MNA para circuitos (`circuit.ts`), Ley de Ohm, serie/paralelo, polímetro. |
| `evaluaciones/` | Esquemas, corrección (`engine.ts`) y gamificación. |
| `database/` | Migraciones SQL, seed. |
| `courses/` | Contenido fuente del curso y de las lecciones 1.1–1.4 (JSON/Markdown). Se regenera con `scripts/write_lessons.py` (lecciones 2–4) y `scripts/build_documents.py` (PPTX/PDF). |
| `notebooklm/` | Material para importación manual en NotebookLM. |
| `presentaciones/`, `manuales/`, `evaluaciones/*.pdf` | PPTX, PDF de la lección y solucionario. |
| `certificados/` | Muestra de certificado (cuenta ficticia, generado por el sistema). |
| `assets/`, `public/` | Marca, ilustraciones animadas, favicon. |
| `tests/` | Unitarias, integración y E2E. |

## Seguridad (lo implementado)
- **Sesiones**: token aleatorio de 256 bits, se guarda solo su hash SHA-256; cookie `httpOnly`, `sameSite=lax`, 7 días; cierre de sesión la destruye en BD.
- **Contraseñas**: bcrypt (coste 11); política mínima de 10 caracteres con letras y números.
- **Fuerza bruta**: bloqueo tras 6 fallos en 15 minutos por correo.
- **Permisos**: matriz de roles en `lib/permissions.ts`, comprobada en servidor en cada página y acción. Alumno ≠ staff: no puede alterar notas, intentos, certificados ni roles (no existe ninguna acción que acepte esos datos del cliente).
- **Evaluación**: las soluciones nunca se envían al navegador; la corrección, el límite de intentos y la XP (idempotente por clave única) se calculan en servidor.
- **Finalización de lección**: clase vista (todas las diapositivas + tiempo mínimo) **y** actividad ≥ 60 % **y** examen ≥ 70 %, verificado en servidor. Abrir una lección no genera certificado.
- **Retos de laboratorio**: el cliente envía su montaje/respuesta; el servidor lo vuelve a simular con el mismo motor.
- **Descargas**: `/api/resources/[id]` exige sesión y matrícula (o staff), con lista blanca de rutas; vídeo con soporte `Range`.
- **Subidas**: límite de tamaño, comprobación de tipo MIME y de firma (magic bytes).
- **Webhook Hotmart**: verificación de `hottok` en tiempo constante, deduplicación por `event_id`, auditoría.
- **Cabeceras** de seguridad en `next.config.ts`. Secretos solo por variables de entorno; nada privado llega al frontend.

## Modelo de datos (resumen)
`users, sessions, login_attempts, departments, courses, modules, lessons, resources, enrollments, quizzes, questions, attempts, lesson_progress, xp_events, activity_days, user_badges, lab_challenges, certificates, purchases, hotmart_events, audit_log`. Ver `database/migrations/001_init.sql`.

## Simuladores
Análisis nodal modificado (MNA) con eliminación gaussiana. Batería con resistencia interna 0,1 Ω; interruptor cerrado 1 mΩ; bombilla R = V²/P; se funde por encima de 1,5× la potencia nominal; los valores < 1 nV/1 nA por ruido numérico se muestran como 0. Validados con pruebas (leyes de Kirchhoff, serie/paralelo, divisor de tensión, circuito abierto, cortocircuito, fundido de bombilla…).

## Limitaciones técnicas conocidas
- La «clase en vídeo» es un reproductor de diapositivas con narración por síntesis de voz del navegador (Web Speech API, es-ES). **No hay vídeo grabado.** El administrador puede subir un vídeo real por lección y el reproductor lo usa.
- El almacenamiento de archivos subidos es disco local (`storage/uploads`). Para producción en plataformas sin disco persistente hay que migrar a almacenamiento de objetos (S3 compatible).
- No hay recuperación de contraseña por correo ni verificación de correo (requiere proveedor de email).
- Accesibilidad: etiquetas ARIA y navegación por teclado en lo principal; **no** se ha pasado una auditoría WCAG formal.
