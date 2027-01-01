# Academia Vídeo IA 360

> Imagina. Describe. Crea vídeo con IA.

Campus digital (Next.js 16 · React 19 · TypeScript · Tailwind 4 · PostgreSQL) que enseña a crear vídeo con IA a partir de prompts.

**Aviso sobre la reutilización:** el proyecto `/academia-electrica-360/` **no existía** en este entorno (el repositorio solo contenía un README), así que no se pudo auditar ni copiar. Se ha construido desde cero con la arquitectura pedida (auth, roles, exámenes, progreso, certificados, Hotmart, administración). Si se aporta ese proyecto, habrá que portar el diseño y el contenido; la lógica está aislada en `lib/`.

## Ejecutar en local

```bash
cd academia-video-ia-360
cp .env.example .env          # rellena SESSION_SECRET y ADMIN_*
npm install
# PostgreSQL propio (NO el de Academia Eléctrica 360):
#   createdb academia_video_ia  (usuario/clave según DATABASE_URL)
npm run db:setup              # migra y siembra (SEED_DEMO=1 añade usuarios y datos FICTICIOS)
python3 scripts/build-content.py && npx tsx scripts/build-notebooklm.ts   # regenera PDF/PPTX/NotebookLM (opcional, ya incluidos)
npm run build && npm start    # http://localhost:3360
```

Usuarios de demostración (ficticios, solo con `SEED_DEMO=1`): `alumno@academia-video-ia.test` / `Alumno-demo-2026!`, `profesor@academia-video-ia.test` / `Profesor-demo-2026!`. Administrador: `ADMIN_EMAIL` / `ADMIN_PASSWORD` del `.env`. **No uses `SEED_DEMO=1` en producción.**

## Pruebas

```bash
npm test              # lógica pura + integración API (requiere el servidor en :3360)  → 57 pruebas
node scripts/e2e.cjs  # extremo a extremo en Chromium, criterios de aceptación       → 34 comprobaciones
npm run typecheck
```

## Qué incluye

- **Campus**: Mi aprendizaje, Mis cursos, Mis lecciones, Laboratorio virtual, Ruleta de retos, Exámenes, Biblioteca, Mi progreso, Certificados, Mi perfil. Progreso en PostgreSQL; abrir una lección no es completarla.
- **Estructura completa** (niveles 1-5 + máster); solo la **lección 1 del nivel 1** está desarrollada, el resto figura «Pendiente de producción».
- **Lección 1**: apuntes, presentación (visor web + PPTX), manual PDF, guion del profesor, narración, glosario, actividad, examen de 10 preguntas con explicación, solucionario y biblioteca de prompts (`content/leccion-1/`, `private-files/`).
- **Laboratorio**: constructor con escena animada (boceto, con aviso), revisor por reglas (adaptador LLM preparado con límite diario, desactivado), calculadora de créditos, guion por clips.
- **Ruleta**: 8 casillas, 7 tipos de reto + premio doble. El servidor elige, corrige y puntúa (`lib/roulette.ts`, `lib/scoring.ts`). Rangos, cartas, racha, sonido con botón de silencio, confeti y `prefers-reduced-motion`.
- **Administración** (roles admin/profesor/alumno): lecciones, retos, ficha de Herramientas (con fuente y fecha), usuarios, precio (solo admin).
- **Hotmart** (`lib/hotmart.ts`, `/api/hotmart/webhook`): sin `HOTMART_HOTTOK` = modo de pruebas (acceso sin compra, sin pagos simulados; webhook responde 503). Con token: concede/retira acceso. **El formato del webhook está asumido y debe verificarse con la documentación de Hotmart antes de producción.**
- **NotebookLM** (`notebooklm/`): 7 carpetas con fuentes fechadas, temario, glosario, explicaciones, FAQ, casos, repaso y guía de podcast. La importación es **manual**: no hay conexión con NotebookLM.

## Despliegue

Necesita Node 22+, PostgreSQL 16 y las variables de `.env.example`. Pasos: crear BD propia, `npm ci && npm run build && npm run db:migrate`, crear el admin con `npm run db:seed` (sin `SEED_DEMO`), `npm start` detrás de HTTPS (la cookie de sesión es `secure` en producción). Los PDF/PPTX viven en `private-files/` y se sirven con control de acceso. **Estado actual: solo funciona en local; no está publicado.**

Costes estimados: hosting Node pequeño + PostgreSQL gestionado ≈ 15-30 €/mes (orientativo, a verificar con el proveedor elegido); dominio ≈ 10-15 €/año; Hotmart cobra comisión por venta (consultar tarifas vigentes); revisor LLM opcional: 0 € mientras esté desactivado.

## Pendiente / limitaciones conocidas

- Vídeo de la lección 1 **sin producir** (hay guion y narración de ≈1.770 palabras, ~12 min). Se pega la URL desde administración. No se han generado audio ni vídeo.
- Lecciones 2-4 del nivel 1 y niveles 2-5 + máster: pendientes de producción. **Nivel 5: revisión legal obligatoria antes de publicar.**
- Herramientas: solo Google Flow con fuente/fecha y sin cifras cerradas (la ayuda de Google es contradictoria); verificar manualmente qué modelos siguen activos. Artículo 50 del Reglamento (UE) 2024/1689: lección 1 lo menciona sin fechas ni obligaciones concretas; fuentes consultadas por búsqueda, pendiente de contraste legal.
- Precio de 39 € provisional. Certificado: HTML imprimible/guardar como PDF (no PDF generado en servidor); privado, sin validez oficial; refleja solo las lecciones ya desarrolladas.
- Editor de preguntas de examen en administración: no incluido (se siembran desde `content/`). Limitador de intentos de login en memoria (un solo proceso). Sin recuperación de contraseña por correo. Fuentes de las diapositivas PPTX: Chakra Petch / IBM Plex Sans (instalarlas para verlas idénticas).

## Despliegue y narración (2026-12-22)

- **Publicado en Render (plan gratuito, Fráncfort):** https://academia-video-ia-360.onrender.com — rama `claude/academia-video-ia-360-4llfdo`, directorio `academia-video-ia-360`, sin despliegue automático (se lanza a mano desde Render).
- **Base de datos:** Postgres gratuito en Neon (proyecto `academia-video-ia-360`, Fráncfort), propia y separada de Academia Eléctrica 360. En Render ya había una base gratuita ocupada por esa otra academia.
- **Producción:** `SEED_DEMO=0` (sin usuarios de demostración), secretos nuevos, modo de pruebas de Hotmart (sin `HOTMART_HOTTOK`: acceso sin compra, sin pagos). El servicio gratuito se «duerme» tras un rato sin visitas y la primera carga tarda.
- **Probado en la URL pública:** portada, registro, acceso admin, campus, descarga del manual (alumno), solucionario bloqueado a alumnos (403) y accesible al admin, /admin redirige al alumno.
- **Narración (ElevenLabs, voz «Jorge», castellano):** los 8 segmentos generados en `private-files/leccion-1/audio/` (unos 11 min 25 s). Ver `private-files/leccion-1/audio/LEEME.md`. Pendiente: comprobar si el plan de ElevenLabs permite uso comercial antes de vender el curso.
