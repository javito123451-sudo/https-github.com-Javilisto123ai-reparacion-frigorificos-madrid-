/**
 * Genera /notebooklm/ con documentos en Markdown listos para IMPORTACIÓN MANUAL en NotebookLM.
 * No existe conexión automática con NotebookLM en este proyecto.
 */
import fs from "node:fs";
import path from "node:path";
import { MODULES, COURSE } from "../courses/curso";
import type { Block, Q } from "../courses/types";

const root = path.resolve(__dirname, "..", "notebooklm");
const w = (rel: string, data: string) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data.trim() + "\n"); };
const dirs = ["01_Introduccion_PYL", "02_Herramientas_Materiales", "03_Tabiqueria", "04_Trasdosados", "05_Techos", "06_Acabados", "07_Trabajos_Especiales", "08_Profesionalizacion"];

const blocks = (bs: Block[]) => bs.map((b) => {
  switch (b.t) {
    case "h": return `\n### ${b.text}\n`;
    case "p": return b.text + "\n";
    case "ul": return b.items.map((i) => `- ${i}`).join("\n") + "\n";
    case "note": return `> Nota: ${b.text}\n`;
    case "warn": return `> **ATENCIÓN:** ${b.text}\n`;
    case "verify": return `> _Revisión pendiente:_ ${b.text}\n`;
    case "diagram": return `*[Diagrama: ${b.key}] ${b.caption}*\n`;
  }
}).join("\n");

const qMd = (q: Q, i: number) => {
  let s = `**${i + 1}. ${q.prompt}**\n`;
  if (q.payload?.options) s += q.payload.options.map((o: any) => `   - ${o.id}) ${o.text}${q.answer?.id === o.id ? "  ← correcta" : ""}`).join("\n") + "\n";
  if (q.type === "match") s += q.payload.left.map((l: any) => `   - ${l.text} → ${q.payload.right.find((r: any) => r.id === q.answer.pairs[l.id]).text}`).join("\n") + "\n";
  if (q.type === "order") s += q.answer.order.map((id: string, n: number) => `   ${n + 1}. ${q.payload.items.find((x: any) => x.id === id).text}`).join("\n") + "\n";
  if (q.type === "numeric") s += `   - Respuesta: ${q.answer.value} ${q.payload.unit ?? ""}\n`;
  return s + `   - Explicación: ${q.explanation}\n`;
};

// ---- 00 Biblioteca técnica
w("00_Biblioteca_Tecnica/00_LEEME_Como_importar_en_NotebookLM.md", `
# Cómo usar esta carpeta con NotebookLM

> **Importante:** no existe conexión automática entre PLADUR 360 y NotebookLM. Estos archivos están preparados para **importación manual**.

1. Crea un cuaderno nuevo en NotebookLM por módulo (o uno para todo el curso).
2. Añade como fuentes los archivos \`.md\` de la carpeta del módulo (formatos admitidos por NotebookLM: texto/Markdown, PDF, Docs…). También puedes subir los PDF de \`/manuales\`.
3. Añade siempre las fuentes de \`00_Biblioteca_Tecnica\` (principios de contenido, normativa a verificar y glosario general).
4. Usa los archivos «Preguntas» para generar cuestionarios y los «Guion» para audio resumen.

## Regla de oro del contenido
Ningún dato numérico (separaciones, espesores, distancias de tornillos, alturas máximas, cargas, prestaciones acústicas o de fuego) debe darse como universal. Esos valores proceden de la **documentación técnica del sistema concreto de un fabricante**. Si subes esa documentación como fuente, indica en tu consulta el sistema exacto.
`);
w("00_Biblioteca_Tecnica/01_Referencias_normativas_a_verificar.md", `
# Referencias normativas (a verificar por el revisor técnico)

| Referencia | Materia |
|---|---|
| UNE-EN 520 | Placas de yeso laminado: definiciones, requisitos, ensayos y tipos (A, D, E, F, H, I, P, R…). |
| UNE-EN 14195 | Componentes de perfilería metálica para sistemas de placas de yeso laminado. |
| UNE-EN 13963 | Materiales para el tratamiento de juntas. |
| UNE 102043 | Montaje de sistemas constructivos con placas de yeso laminado. |
| CTE DB-SI | Seguridad en caso de incendio. |
| CTE DB-HR | Protección frente al ruido. |
| CTE DB-HE | Ahorro de energía. |
| Ley 31/1995 y RD 1627/1997 | Prevención de riesgos laborales; seguridad y salud en obras de construcción. |

> Este listado es orientativo: debe confirmarse la **versión vigente** de cada norma y su aplicabilidad antes de comercializar el curso.
`);
w("00_Biblioteca_Tecnica/02_Pendiente_de_documentacion_de_fabricante.md", `
# Documentación de fabricante pendiente de aportar

Para poder verificar las fichas de sistema (calculadora y laboratorio) hace falta, por cada sistema, la documentación técnica oficial:

- Manual técnico / catálogo de sistemas del fabricante (edición y fecha).
- Ficha del sistema: tipo y dimensiones de placa, perfilería (series, separaciones máximas, alturas máximas), fijaciones (tipo y separación), aislamiento, tratamiento de juntas.
- Documentos de prestaciones (acústicas, resistencia al fuego, humedad) con su número de ensayo/informe.

Mientras no se aporten, las fichas de la aplicación son **de demostración didáctica** y están marcadas como no verificadas.
`);
let gloss = "# Glosario general del curso\n\n";
const seen = new Set<string>();
for (const m of MODULES) for (const l of m.lessons) for (const g of l.glossary ?? []) if (!seen.has(g.term)) { seen.add(g.term); gloss += `**${g.term}.** ${g.def}\n\n`; }
w("00_Biblioteca_Tecnica/03_Glosario_general.md", gloss);
w("00_Biblioteca_Tecnica/04_Programa_del_curso.md", `# ${COURSE.title}\n\n${COURSE.description}\n\n` + MODULES.map((m, i) => `## Módulo ${i + 1} — ${m.title} (${m.status})\n${m.summary}\n\n` + m.lessons.map((l, j) => `${j + 1}. ${l.title}`).join("\n")).join("\n\n"));

// ---- Módulos
MODULES.forEach((m, i) => {
  const d = dirs[i];
  w(`${d}/00_Resumen_del_modulo.md`, `# Módulo ${i + 1} — ${m.title}\n\n**Estado:** ${m.status === "disponible" ? "contenido desarrollado (pendiente de revisión técnica)" : "solo estructura; contenido pendiente de desarrollo"}\n\n${m.summary}\n\n## Lecciones\n${m.lessons.map((l, j) => `${j + 1}. ${l.title}`).join("\n")}\n`);
  if (m.status !== "disponible") {
    w(`${d}/01_Fuentes_pendientes.md`, `# Fuentes pendientes — ${m.title}\n\nEste módulo todavía no tiene contenido. Antes de redactarlo hay que reunir:\n\n- Documentación técnica de fabricantes relacionada con: ${m.lessons.map((l) => l.title).join("; ")}.\n- Normativa española aplicable (ver \`00_Biblioteca_Tecnica\`).\n- Material de seguridad específico de las tareas del módulo.\n\n> No hay glosario, guion ni preguntas todavía: no se publican contenidos vacíos como terminados.\n`);
    return;
  }
  m.lessons.forEach((l, j) => {
    const p = `${d}/L${j + 1}_${l.slug}`;
    w(`${p}_01_Fuente.md`, `# ${l.title}\n\n**Duración:** ${l.durationMin} min · **Nivel:** principiante\n\n## Objetivos\n${(l.objectives ?? []).map((o) => `- ${o}`).join("\n")}\n\n## Contenido\n${blocks(l.content ?? [])}`);
    w(`${p}_02_Glosario.md`, `# Glosario — ${l.title}\n\n` + (l.glossary ?? []).map((g) => `**${g.term}.** ${g.def}`).join("\n\n"));
    if (l.guion) w(`${p}_03_Guion_profesor.md`, "```text\n" + l.guion + "\n```");
    w(`${p}_04_Preguntas.md`, `# Preguntas — ${l.title}\n\n` + (l.quiz ?? []).map(qMd).join("\n"));
  });
  if (m.finalExam) w(`${d}/99_Examen_final_con_solucionario.md`, `# Examen final del módulo ${i + 1} (con solucionario)\n\n` + m.finalExam.map(qMd).join("\n"));
});
console.log("NotebookLM generado en", root);
