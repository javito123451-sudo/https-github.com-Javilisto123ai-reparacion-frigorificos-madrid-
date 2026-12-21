# Guía de instalación (local)

Requisitos: Node.js ≥ 20, PostgreSQL ≥ 14 (probado con 16), npm. Opcional para regenerar materiales: Python 3 con `python-pptx` y `reportlab`, y Playwright (solo para PNG de ilustraciones y pruebas E2E).

```bash
cd academia-electrica-360
npm install
cp .env.example .env            # ajusta DATABASE_URL y valores
# Crear base de datos y usuario (ejemplo):
#   createuser academia --pwprompt && createdb -O academia academia360
npm run db:reset                # migra y siembra (BORRA los datos: solo en desarrollo)
npm run build && npm start      # o: npm run dev
```

La app queda en http://localhost:3000 (o el puerto de `PORT`).

## Cuentas de demostración (solo desarrollo)
Se crean únicamente si `SEED_DEMO_ACCOUNTS=true`. Son **credenciales públicas de demo**: no usarlas en producción.

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@academia360.test | Admin360-Demo!2026 |
| Profesor | profesor@academia360.test | Profesor360-Demo!2026 |
| Alumno (matriculado) | alumno@academia360.test | Alumno360-Demo!2026 |

Hay además tres alumnos ficticios marcados «(ficticia/o)» con intentos de ejemplo para que el panel de resultados no esté vacío.

## Variables de entorno
| Variable | Uso |
|---|---|
| `DATABASE_URL` | Conexión PostgreSQL. |
| `APP_URL` | URL pública; se usa en el enlace de verificación del certificado. |
| `SESSION_SECRET` | Reservada. Las sesiones usan tokens aleatorios guardados con hash en BD; hoy no se utiliza para firmar nada. Conviene definirla igualmente. |
| `AUTO_ENROLL_DEMO` | `true`: al registrarse, el alumno se matricula (origen `demo`) en el curso para poder probar. **Ponlo en `false` en producción**: el acceso lo da la compra (Hotmart) o el administrador. |
| `SEED_DEMO_ACCOUNTS` | `true` solo en desarrollo. En producción define `ADMIN_EMAIL` y `ADMIN_PASSWORD` para crear el primer administrador. |
| `MIN_CLASS_WATCH_RATIO` | Fracción mínima de la duración de la clase que debe transcurrir antes de poder marcarla como vista (por defecto 0,5). Las pruebas E2E la ponen a 0. |
| `HOTMART_MODE` | `test` (permite eventos simulados desde el panel) o `live`. |
| `HOTMART_HOTTOK` | Token de verificación de los webhooks. Sin él, `/api/hotmart` rechaza todo (503). |
| `HOTMART_PRODUCT_ID`, `HOTMART_CHECKOUT_URL` | Producto asociado al curso y enlace de compra. |
| `HOTMART_CLIENT_ID/SECRET` | Reservadas para una futura consulta a la API de Hotmart (no usadas en el MVP). |

## Regenerar materiales
`npm run assets:build` regenera ilustraciones SVG/PNG (requiere Playwright: `PLAYWRIGHT_PATH=/ruta/a/playwright`), PPTX y PDF.

## Pruebas
```bash
npm test                         # 72 pruebas unitarias, de contenido e integración (requiere BD sembrada)
npm run build && MIN_CLASS_WATCH_RATIO=0 PORT=3100 npm start &
PLAYWRIGHT_PATH=... node tests/e2e/run.mjs          # E2E navegador
PLAYWRIGHT_PATH=... node tests/e2e/certificado.mjs  # certificado
```

## Producir una lección nueva
1. Crear `scripts/lessons/lNN.py` con el mismo formato que `l02.py` (diapositivas con narración, apuntes, glosario, actividad y examen) y añadirlo a `scripts/write_lessons.py`.
2. `python3 scripts/write_lessons.py && python3 scripts/build_documents.py && python3 scripts/build_notebooklm_m1.py`.
3. Marcar la lección como `"published"` en `courses/electricidad-desde-cero/course.json` y añadirla a `LESSONS` en `scripts/build_documents.py`.
4. `npm test` valida automáticamente esquemas, soluciones, ilustraciones y recursos antes de publicar.
