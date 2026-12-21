# Informe ejecutivo — Academia Eléctrica 360 (MVP)

Fecha: 21/12/2026

## 1. Qué se ha construido
Un campus web funcional (no una maqueta): registro/login, panel del alumno, curso «Electricidad desde cero» con su estructura completa de 8 módulos y 26 lecciones (producido el módulo 1 completo: lecciones 1.1 a 1.4), laboratorio virtual con 4 simuladores, motor de evaluación con 8 tipos de pregunta, progreso/XP/insignias/rachas, certificados PDF verificables, panel de administración con roles, adaptador Hotmart, material para NotebookLM y documentos descargables (PPTX, manuales PDF, solucionario).

## 2. Tecnología
Next.js 16 · React 19 · TypeScript · Tailwind v4 · PostgreSQL · Server Actions · pdfkit · vitest · Playwright. Detalle en `ARQUITECTURA.md`.

## 3. Funciones terminadas y probadas
Registro/login con sesiones seguras y límite de intentos · matrícula (demo/admin/compra de prueba) · módulo 1 completo, 4 lecciones (clase de 7 a 13 min, apuntes, glosario, 3 descargas por lección, actividad de 8 ítems y examen de 10 preguntas con 3 intentos y corrección en servidor) · simuladores: circuito básico (MNA), Ley de Ohm con desarrollo, serie/paralelo, polímetro, y 6 retos validados en servidor · progreso persistente · certificado de lección con verificación pública · panel admin: cursos, módulos, lecciones, subida de vídeo/PDF, preguntas, matrículas, alumnos, resultados, certificados (revocar), usuarios/roles, Hotmart, auditoría. Evidencia: `INFORME_PRUEBAS.md` (72 pruebas automáticas + 38 + 14 + 6 + 6 comprobaciones E2E).

## 4. Pruebas ejecutadas
Ver `INFORME_PRUEBAS.md`. Todo en verde en la última ejecución.

## 5. Errores corregidos
Cinco durante QA (build con Tailwind v4 y Server Actions, etiquetas de corrección, ruido numérico del simulador, etc.); listados en el informe.

## 6. Pendiente / limitaciones (importante)
- **22 de 26 lecciones sin producir** (módulos 2–8); los departamentos 02–06 están solo estructurados. Las lecciones 1.2–1.4 han tenido revisión interna, no de un especialista externo.
- **No hay vídeo grabado**: la clase es diapositivas + narración de voz del navegador. Para vídeo real hay que grabarlo y subirlo desde el panel.
- **Contenido normativo sin contrastar** con el BOE (REBT, RD 614/2001, RD 337/2014, RD 223/2008): el entorno no tuvo acceso. Pendiente de revisión técnica; alta tensión exige especialista.
- **Hotmart no probado contra el servicio real.**
- **No desplegado públicamente.**
- Sin recuperación de contraseña por correo ni verificación de email; almacenamiento de subidas en disco local; sin auditoría WCAG; certificado de curso inalcanzable hasta que haya contenido completo y examen final.
- Textos de privacidad/condiciones son plantillas: necesitan revisión legal (RGPD).

## 7. Cómo ejecutarlo
`documentation/INSTALACION.md` (5 comandos).

## 8. Acceso de administración (solo demo local)
`admin@academia360.test` / `Admin360-Demo!2026` (también profesor y alumno en `INSTALACION.md`). Son credenciales públicas de demo: eliminarlas antes de producción.

## 9. Cómo probar como alumno
Entrar con `alumno@academia360.test` o registrarse (con `AUTO_ENROLL_DEMO=true` queda matriculado): Mis cursos → lección 1 → recorrer la clase → actividad → laboratorio → examen → Mi progreso → Certificados.

## 10. Despliegue
`DESPLIEGUE.md`. No se ha desplegado ni se ha contratado ningún servicio.

## 11. Conexión con Hotmart
`HOTMART.md`: URL del webhook, hottok, ID de producto, pasos de verificación con una compra real de bajo importe.

## 12. Costes estimados de infraestructura (orientativos, a verificar en tarifas vigentes)
| Concepto | Rango mensual aproximado |
|---|---|
| Hosting Node (instancia pequeña) | 5–25 € |
| PostgreSQL gestionado | 0–25 € (planes gratuitos limitados; 15–25 € para producción con copias) |
| Almacenamiento de vídeos/PDF y ancho de banda | 1–20 € según volumen (el vídeo es lo que más pesa; valorar alojamiento de vídeo especializado) |
| Dominio | ≈ 10–15 € al año |
| Correo transaccional (cuando se implemente recuperación de contraseña) | 0–20 € |
| Comisiones de Hotmart | Variables por venta: consultar condiciones vigentes |
Orden de magnitud para un lanzamiento pequeño: **≈ 20–90 € al mes** más comisiones. Cifras estimadas, no presupuestos.
