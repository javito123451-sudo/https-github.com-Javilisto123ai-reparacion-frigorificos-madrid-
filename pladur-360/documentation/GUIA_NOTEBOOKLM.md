# Guía NotebookLM

**No existe conexión automática** con NotebookLM. La carpeta `notebooklm/` es un paquete de documentos para **importación manual**.

```
notebooklm/
  00_Biblioteca_Tecnica/   leeme, referencias normativas a verificar, documentación de fabricante pendiente, glosario, programa
  01_Introduccion_PYL/     resumen, 5 lecciones (fuente, glosario, preguntas; guion del profesor solo en la L1), examen final con solucionario
  02_… a 08_…              resumen del módulo y «fuentes pendientes» (sin contenido desarrollado)
```
## Uso
1. En NotebookLM crea un cuaderno por módulo (o uno general).
2. Añade como fuentes los archivos `.md` de `00_Biblioteca_Tecnica` y de la carpeta del módulo (`99_Examen_final…` solo si quieres que NotebookLM conozca las respuestas); añade también el manual PDF (`manuales/`).
3. **Añade la documentación técnica real del fabricante/sistema** que vayas a usar: sin ella NotebookLM solo resumirá el contenido genérico.
4. Los módulos 2-8 contienen solo el esquema y una lista de «fuentes pendientes»; no hay contenido desarrollado.
Regenerar el paquete: `npm run generate:assets`.
