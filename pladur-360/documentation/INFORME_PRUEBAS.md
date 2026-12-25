# Informe de pruebas

Entorno: Linux, Node 22, PostgreSQL 16 local, Next.js 16 en modo producción (`next build` + `next start`), Chromium headless (WebGL por software).
Fecha de la última ejecución: ver `documentation/RESULTADOS_E2E.md`.

## Resumen
| Suite | Comando | Resultado |
|---|---|---|
| Unitarias (calculadora, corrección) | `npm test` | **13 / 13** |
| API + servidor real + BD de pruebas | `npm run test:e2e` | **116 / 116** (incluye los módulos 2 y 3: lecciones, examen final y certificado) |
| Interfaz en navegador (registro, laboratorio de montaje, lección) | `npx tsx tests/e2e/ui.ts` | **10 / 10**, sin errores JS |
| Compilación | `npx tsc --noEmit`, `npx next build` | sin errores |
| Revisión visual | capturas en `documentation/capturas/` (21), contactos del PDF/PPTX/animación | correcta tras correcciones |

## Qué cubren
- **Calculadora**: superficies, placas, huecos, desperdicio, validaciones, determinismo, y que una ficha incompleta **no inventa** tornillos ni montantes.
- **Corrección**: single/tf/match (crédito parcial)/order/numeric/label, umbral 70 %, y que la versión pública no contiene respuestas.
- **Auth**: contraseña débil, duplicado 409, login sin enumerar usuarios, mayúsculas en correo, rate limit 429, logout.
- **Autorización**: 401 sin sesión en API y redirección en páginas; alumno 403 en rutas admin; profesor no marca «revisada», no verifica fichas ni gestiona matrículas; origen cruzado 403.
- **Examen/progreso**: el cuestionario no filtra respuestas; examen en blanco suspende; aprobado da puntos **una sola vez**; historial de intentos; progreso persistente; lección completa por pasos.
- **Contenido**: módulo 2+ no publicado; sin lecciones publicadas fuera del módulo 1.
- **Certificado**: 409 sin lecciones/examen final; emisión; idempotencia; verificación pública; acceso al imprimible solo del titular.
- **Materiales**: descarga con matrícula; 403 sin matrícula activa.
- **Hotmart (modo prueba)**: sin token/falso 401; alta; duplicado ignorado; reembolso revoca; reactivación; registro de eventos; simulador solo admin.
- **Laboratorio**: orden de pasos con mensajes de error, finalización, corte, info de componente, puntos una sola vez.
- **Animación 3D**: 12 escenas renderizadas y revisadas visualmente (contact sheet); sin errores de página.

## Errores encontrados y corregidos durante el desarrollo
1. Rutas Next exportaban símbolos no permitidos → movidos a `lib/`.
2. Logo recortado y etiquetas de diagramas solapadas → viewBox y desplazamientos corregidos; punta del isotipo rehecha.
3. Servidor antiguo sirviendo tras recompilar (500 en chunks) → procedimiento de reinicio documentado (matar `next-server`).
4. Habitación 3D con paredes que tapaban la cámara → rehecha con planos de una cara (efecto casa de muñecas).
5. Etiquetas 3D enormes/solapadas → tamaño fijo en píxeles y reglas de visibilidad.
6. Saltar de escena en la animación no la reproducía; el «visto» podía marcarse sin verla → `go()` reproduce y se exige ≥ 30 s reales + 12 escenas.
7. Tornillos visibles a través del acabado; etiquetas de sección ambiguas → ocultos con acabado; etiquetas por capa.
8. Cámara del simulador de techos muy lejana → acercada.
9. Test e2e: `GET /api/admin/users` devuelve 405 (no existe GET) → criterio ajustado (no expone datos).

## Limitaciones de las pruebas (honestidad)
- Solo Chromium headless; no se probó Safari/Firefox ni móviles reales (el diseño es responsive pero sin verificación formal en dispositivos).
- El e2e de UI no recorre todas las pantallas (examen y actividad se prueban por API; las pantallas se verifican por captura).
- Un `pageerror` aislado («removeChild») apareció una vez al pulsar escenas muy rápido durante una sesión exploratoria; no se reprodujo en ejecuciones posteriores ni en la suite de UI. **Sin resolver la causa**.
- Hotmart **no** se probó contra Hotmart real. Sin pruebas de carga, accesibilidad formal ni seguridad externa.
- El contenido técnico no ha sido validado por un profesional.
