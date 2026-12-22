# ACADEMIA ELÉCTRICA 360 — MVP

*Comprende. Aprende. Domina la electricidad.*

Campus online funcional: registro e inicio de sesión, curso «Electricidad desde cero» con el módulo 1 completo (4 lecciones: clase con presentación y narración, apuntes, PDF, glosario, actividad y examen), laboratorio virtual con 4 simuladores, progreso persistente, XP/insignias/rachas, certificado verificable, panel de administración y adaptador de Hotmart.

- Instalación y cuentas de demo: [documentation/INSTALACION.md](documentation/INSTALACION.md)
- Arquitectura y seguridad: [documentation/ARQUITECTURA.md](documentation/ARQUITECTURA.md)
- Despliegue: [documentation/DESPLIEGUE.md](documentation/DESPLIEGUE.md) · Hotmart: [documentation/HOTMART.md](documentation/HOTMART.md) · NotebookLM: [documentation/NOTEBOOKLM.md](documentation/NOTEBOOKLM.md)
- Informe de pruebas: [documentation/INFORME_PRUEBAS.md](documentation/INFORME_PRUEBAS.md) · Informe ejecutivo: [documentation/INFORME_EJECUTIVO.md](documentation/INFORME_EJECUTIVO.md)

```bash
npm install && cp .env.example .env && npm run db:reset && npm run build && npm start
```

## Alcance y avisos
- Solo el **módulo 1** (lecciones 1.1–1.4, 4 de 26) está producido; el resto figura como «pendiente de producción».
- La «clase en vídeo» es un reproductor de diapositivas con narración por voz del navegador (no hay vídeo grabado).
- Formación teórica y educativa. La academia **no** es un centro acreditado y sus certificados no tienen valor oficial ni habilitan para trabajar en instalaciones eléctricas.
- Contenido normativo y de alta tensión: pendiente de revisión por especialista y de contraste con las fuentes oficiales.
- No está desplegada públicamente. Hotmart y NotebookLM: ver sus guías (Hotmart no verificado contra el servicio real; NotebookLM es importación manual).


## Lanzamiento
Ver `documentation/LANZAMIENTO.md` (qué falta para vender en Hotmart, configuración de correo, textos legales y flujo de acceso). Recuperación de contraseña: `/recuperar` (requiere `RESEND_API_KEY` y `EMAIL_FROM`).
