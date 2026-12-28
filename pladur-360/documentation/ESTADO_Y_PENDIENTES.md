# Estado del MVP y lista de pendientes

## Completado y probado
- Marca (logo, isotipo, paleta, iconografía, portadas, plantilla de certificado), `brand/IDENTIDAD_VISUAL.md`.
- Campus responsive: inicio, mis cursos, continuar, lecciones, laboratorio, exámenes, biblioteca, progreso, certificados, perfil.
- Panel admin: contenidos (módulos/lecciones), editor de lección, alumnos y matrículas, calificaciones, certificados, fichas de sistema, Hotmart.
- Roles ADMINISTRADOR / PROFESOR / ALUMNO con control en servidor.
- Módulo 1 (5 lecciones) , módulo 2 (8 lecciones) , módulo 3 (9 lecciones) y módulo 4 (6 lecciones) con contenido, glosario, actividad, test de lección y examen final de módulo (15 preguntas).
- Lección 1 completa: guion del profesor, narración, PPTX (13 diapositivas con notas), manual PDF (7 pp.), 12 diagramas/portadas, glosario, actividad (etiquetar + relacionar), examen de 10 preguntas, solucionario docente (PDF) y corrección automática.
- Animación 3D interactiva de 12 escenas + `animaciones/GUION_VIDEO_tabique.md` (guion para producir el vídeo).
- Laboratorio: montaje, calculadora, trasdosados, techos.
- Progreso, puntos, insignias, niveles, retos; certificado privado con verificación pública por código.
- Hotmart en modo prueba (webhook, simulador, idempotencia, revocación).
- Paquete NotebookLM para importación manual.

## NO hecho / pendiente (importante)
1. **Revisión técnica por un profesional experimentado** de todo el contenido (todas las lecciones figuran «pendiente de revisión»).
2. **Fichas de sistema reales**: las 3 fichas son DEMO no verificadas. Hay que cargar datos de documentación técnica de un fabricante/sistema concreto y verificarlos (admin, con documento fuente) antes de que la calculadora tenga valor técnico. La animación y el laboratorio no contienen cotas normativas.
3. **Vídeo**: existe una versión renderizada de la lección 1 (`animaciones/M1L1_…mp4`, 12 fps, voz de IA) pero **sin voz en las escenas 6 y 12** (cuota de síntesis agotada). Falta una versión definitiva con voz profesional y mejores planos de cámara en las escenas 8-10. El vídeo aún no está enlazado en el campus (solo la animación interactiva).
4. Módulo 2 («Herramientas y materiales») desarrollado: 8 lecciones, glosarios, actividades, tests, examen final de 15 preguntas, manual PDF y presentación del módulo. **Sin animación 3D, sin guion del profesor por lección y sin vídeo.** Es contenido general sin cifras técnicas; pendiente de revisión profesional. Módulo 3 («Construcción de tabiques») desarrollado en las mismas condiciones: 9 lecciones, examen final de 16 preguntas, manual PDF y presentación; sin animación, vídeo ni guion del profesor. Módulo 4 («Trasdosados») desarrollado igual: 6 lecciones, examen final de 15 preguntas, manual y presentación; sin animación, vídeo ni guion. Módulos 5-8: estructura «próximamente», **sin lecciones** (no se publican vacías). Lecciones 2-5 del M1 no tienen guion del profesor ni presentación propia.
5. Despliegue real, dominio, HTTPS, backups: **no realizados**.
6. Hotmart real: producto, webhook y credenciales **no configurados**; formato del webhook no contrastado con Hotmart real. No se ha simulado ningún pago real.
7. Email transaccional (verificación, recuperación de contraseña, certificados), textos legales y RGPD.
8. Subida de vídeo con streaming/CDN; hoy admite mp4/webm hasta 200 MB en disco local.
9. Tests de carga, accesibilidad formal (WCAG) y pruebas en dispositivos reales; probado solo con Chromium headless.
10. Producción del certificado en PDF (hoy es página imprimible → «Guardar como PDF»). No es un título oficial ni acreditado.

## Mejoras futuras sugeridas
Editor de preguntas con vista previa, importación CSV, bancos aleatorios con rotación, analítica por pregunta, foros/consultas al profesor,
cursos de pago por módulo, app móvil/PWA offline, multi-idioma, escenas 3D para trasdosados y techos al nivel de la del tabique.
