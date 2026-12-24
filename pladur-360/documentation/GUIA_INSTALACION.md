# Guía de instalación (local)

## Requisitos
Node.js ≥ 20, PostgreSQL ≥ 14, Python 3 (solo para regenerar PDF/PPTX: `reportlab`, `python-pptx`).

## Pasos
1. `npm install`
2. Crea usuario y bases de datos:
   ```sql
   CREATE USER pladur WITH PASSWORD 'pladur_dev';
   CREATE DATABASE pladur360 OWNER pladur;
   CREATE DATABASE pladur360_test OWNER pladur;   -- solo para los tests e2e
   ```
3. `cp .env.example .env.local` y rellena `DATABASE_URL` y `SESSION_SECRET` (`openssl rand -hex 32`).
   Para probar por HTTP sin TLS añade `INSECURE_COOKIES=1` (nunca en producción real).
4. `npm run db:reset` → crea el esquema y siembra datos (curso, 8 módulos, módulo 1 publicado, preguntas, fichas demo, usuarios de prueba, materiales PDF/PPTX).
5. `npm run dev` (desarrollo) o `npm run build && npm start` (producción). Puerto 3360.
6. Comprueba `http://localhost:3360/api/health` → `{"ok":true,"db":"up"}`.

## Pruebas
- `npm test` — unitarias (calculadora, corrección).
- `npm run build && npm run test:e2e` — arranca un servidor propio en el puerto 3361 contra `pladur360_test` (la **reinicia**) y escribe `documentation/RESULTADOS_E2E.md`.

## Regenerar materiales
`npm run generate:assets` (SVG/PNG, JSON, guion de vídeo, NotebookLM) y `npm run generate:docs` (PDF y PPTX).
Los PNG requieren Playwright: `PLAYWRIGHT_PATH=<ruta> node scripts/svg2png.js --all`.
