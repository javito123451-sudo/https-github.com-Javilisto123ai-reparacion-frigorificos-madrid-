# PLADUR 360 — Informe ejecutivo de entrega

## En una frase
Existe un **MVP funcional que se ejecuta en local**, probado automáticamente, con el módulo 1 desarrollado. **No está publicado en Internet, no vende nada y su contenido técnico necesita revisión profesional antes de comercializarse.**

## Entregables (los 22 solicitados)
| # | Entregable | Estado | Dónde |
|---|---|---|---|
| 1 | Código fuente | ✅ | este repositorio (`pladur-360/`) |
| 2 | Aplicación funcional | ✅ local | `npm start` |
| 3 | Base de datos | ✅ | `database/schema.sql`, seed |
| 4 | Logo | ✅ | `brand/` |
| 5 | Identidad visual | ✅ | `brand/IDENTIDAD_VISUAL.md`, portadas, plantilla de certificado |
| 6 | Campus del alumno | ✅ | `/campus` |
| 7 | Panel admin | ✅ | `/admin` |
| 8 | Módulo 1 | ✅ 5 lecciones + examen final | `courses/` |
| 9 | Lección 1 | ✅ completa | `courses/m1l1.ts` |
| 10 | PowerPoint | ✅ lección 1 (13 diap. con notas) | `presentaciones/` |
| 11 | Manual PDF | ✅ lección 1 (7 pp.) | `manuales/` |
| 12 | Animación 3D | ✅ interactiva (12 escenas); ⚠️ **vídeo renderizado no producido** (hay guion) | `animaciones/` |
| 13 | Laboratorio virtual | ✅ 4 simuladores | `simuladores/` |
| 14 | Calculadora | ✅ dirigida por fichas; fichas **demo** | `lib/calculator.ts` |
| 15 | Examen interactivo | ✅ 10 preguntas L1 + tests L2-5 + final de módulo | |
| 16 | Sistema de progreso | ✅ + puntos, insignias, niveles, retos | |
| 17 | Documentación técnica | ✅ | `documentation/ARQUITECTURA_Y_SEGURIDAD.md` |
| 18 | Guía de instalación | ✅ | `GUIA_INSTALACION.md` |
| 19 | Guía de despliegue | ✅ (**sin desplegar**) | `GUIA_DESPLIEGUE.md` |
| 20 | Guía Hotmart | ✅ (**modo prueba**) | `GUIA_HOTMART.md` |
| 21 | Guía NotebookLM | ✅ (importación **manual**) | `GUIA_NOTEBOOKLM.md`, `notebooklm/` |
| 22 | Informe de pruebas | ✅ | `INFORME_PRUEBAS.md`, `RESULTADOS_E2E.md` |

Capturas: `documentation/capturas/`. Pendientes y mejoras: `ESTADO_Y_PENDIENTES.md`.

## Cómo probarlo
Instalar según `GUIA_INSTALACION.md` y entrar en `http://localhost:3360` con los usuarios de prueba (solo desarrollo):
`admin@pladur360.test` / `Admin-Pladur360!` · `profesor@pladur360.test` / `Profe-Pladur360!` · `alumno@pladur360.test` / `Alumno-Pladur360!`.
No hay enlace de acceso público: **no desplegado**.

## Decisiones de rigor técnico
- La animación, el laboratorio y la calculadora **no inventan** separaciones, espesores ni distancias de tornillos: salen de fichas de sistema; lo no documentado queda en blanco y se avisa. Las fichas incluidas son DEMO (no verificadas, con aviso visible).
- Se usa siempre el término genérico «placa de yeso laminado (PYL)»; sin marcas de fabricantes.
- Seguridad (manipulación, corte, lijado, polvo, taladrado, trabajo en altura) tratada en la lección 5 y avisos; marcados «pendiente de revisión técnica».
- Certificados: de finalización **privados**, no títulos oficiales.

## Costes de infraestructura (orientativos, a verificar con cada proveedor)
Desarrollo local: 0 €. Producción mínima viable: hosting Node (≈ 5–25 €/mes) + PostgreSQL gestionado (0–25 €/mes; hay planes gratuitos limitados) + dominio (≈ 10–15 €/año) + email transaccional (plan gratuito inicial). Hotmart cobra una comisión por venta (consultar tarifas vigentes). Vídeo en alta calidad/CDN y almacenamiento de objetos añadirían coste según uso.

## Pasos para vender en Hotmart
Ver `GUIA_HOTMART.md`. Resumen: (1) revisión técnica del contenido y fichas reales; (2) desplegar con HTTPS y `ENROLLMENT_MODE=hotmart`; (3) crear producto y webhook en Hotmart; (4) compra de prueba en sandbox; (5) textos legales y facturación; (6) lanzar. **Nada de esto se ha hecho ni se hará sin tu autorización.**

## Próximas mejoras prioritarias
1. Revisión profesional + fichas reales verificadas. 2. Vídeo de la lección 1 (guion listo) y voz profesional. 3. Despliegue de staging. 4. Email (verificación, recuperación), RGPD. 5. Módulo 2 completo.
