# Guía de importación en NotebookLM

**NotebookLM no está conectado automáticamente a la plataforma.** No existe ninguna integración técnica en este proyecto; el flujo es manual.

1. Entra en NotebookLM con tu cuenta y crea un cuaderno por departamento (por ejemplo «AE360 · 01 Fundamentos»).
2. En «Añadir fuentes», sube los archivos de la carpeta correspondiente de `notebooklm/` (los `.md`/`.txt` se aceptan como texto; si tu versión no admite `.md`, cámbialos a `.txt` o pégalos como texto). Los PDF de `manuales/` también sirven como fuente.
3. Sube siempre `00_Biblioteca_Tecnica/FUENTES.md` para que el cuaderno conozca el estado de verificación de cada fuente.
4. Pide resúmenes, tarjetas, preguntas o un «audio overview» **solo sobre fuentes marcadas como verificadas**. Revisa lo generado: NotebookLM puede equivocarse y no sustituye la revisión técnica.
5. Cuando se produzcan nuevas lecciones, añade sus archivos al cuaderno y actualiza `FUENTES.md` con fecha.

Estado a 21/12/2026: solo `01_Fundamentos` tiene material real (Lecciones 1.1 a 1.4, módulo 1). Las demás carpetas están marcadas «pendiente de producción».
