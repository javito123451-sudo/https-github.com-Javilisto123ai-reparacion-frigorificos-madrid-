import "./env";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement as h } from "react";
import { Isotipo, Logo, Cover, PylIcon, type IconName } from "../components/brand/Brand";
import { SeccionTabique, TresFamilias, AlzadoEstructura, ComponentesDiagram } from "../components/diagrams/Diagrams";
import { COURSE, MODULES } from "../courses/curso";
import { TABIQUE_SCENES, TOTAL_DUR } from "../animaciones/tabique";
import { BRAND } from "../lib/brand";

const root = path.resolve(__dirname, "..");
const w = (rel: string, data: string) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); };
const svg = (el: any) => '<?xml version="1.0" encoding="UTF-8"?>\n' + renderToStaticMarkup(el).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');

// ---------- Identidad visual ----------
w("brand/logo.svg", svg(h(Logo, { height: 100 })));
w("brand/logo-inverso.svg", svg(h("svg", { xmlns: "http://www.w3.org/2000/svg", width: 460, height: 100, viewBox: "0 0 460 100" }, h("rect", { width: 460, height: 100, fill: BRAND.colors.grafito }), h(Logo, { height: 100, inverse: true }))));
w("brand/isotipo.svg", svg(h(Isotipo, { size: 240 })));
w("brand/isotipo-sin-fondo.svg", svg(h(Isotipo, { size: 240, bg: false })));
const icons: IconName[] = ["placa", "canal", "montante", "tornillo", "aislamiento", "nivel", "techo", "trasdosado", "seguridad", "calculo"];
icons.forEach((n) => w(`brand/iconos/${n}.svg`, svg(h(PylIcon, { name: n, size: 96, color: BRAND.colors.grafito }))));
w("brand/IDENTIDAD_VISUAL.md", `# PLADUR 360 — Identidad visual

**Eslogan:** ${BRAND.slogan}

**Descripción:** ${BRAND.description}

## Paleta
| Nombre | HEX | Uso |
|---|---|---|
| Azul grafito | ${BRAND.colors.grafito} | Fondos, titulares, navegación |
| Naranja construcción | ${BRAND.colors.naranja} | Acentos, llamadas a la acción, montantes |
| Gris cemento | ${BRAND.colors.cemento} | Líneas, bordes, texto secundario |
| Blanco | ${BRAND.colors.blanco} | Superficies, placas |

## Isotipo
Sección esquemática de un tabique (placa · montante · placa) dentro de un anillo de 360°: la idea de dominar el sistema «en todos sus ángulos».

## Tipografía
Inter (con alternativas Helvetica Neue / Arial). Titulares en peso 800, texto en 400-600.

## Ficheros
- \`logo.svg\`, \`logo-inverso.svg\` (para fondos oscuros)
- \`isotipo.svg\`, \`isotipo-sin-fondo.svg\`
- \`iconos/*.svg\`: iconografía propia (placa, canal, montante, tornillo, aislamiento, nivel, techo, trasdosado, seguridad, cálculo)
- \`../assets/covers/\`: portadas de módulos y lecciones
- \`../certificados/plantilla-certificado.svg\`: plantilla del certificado privado de finalización

## Normas de uso
- No se usan marcas registradas de fabricantes como si fueran propias; se emplea el término genérico «placa de yeso laminado (PYL)».
- Los certificados son privados de finalización y no se presentan como títulos oficiales.
`);

// ---------- Portadas ----------
const modIcons: IconName[] = ["placa", "nivel", "montante", "trasdosado", "techo", "calculo", "aislamiento", "calculo"];
MODULES.forEach((m, i) => w(`assets/covers/modulo-${i + 1}.svg`, svg(h(Cover, { kicker: `Módulo ${i + 1}`, title: m.title, number: String(i + 1), icon: modIcons[i] }))));
MODULES[0].lessons.forEach((l, i) => w(`assets/covers/m1-leccion-${i + 1}.svg`, svg(h(Cover, { kicker: `Módulo 1 · Lección ${i + 1}`, title: l.title, number: String(i + 1), icon: (["placa", "montante", "placa", "tornillo", "seguridad"] as IconName[])[i] }))));

// ---------- Diagramas técnicos ----------
const diag: Record<string, any> = {
  "seccion-tabique": h(SeccionTabique, { mode: "labels" }), "tres-familias": h(TresFamilias), "alzado-estructura": h(AlzadoEstructura), componentes: h(ComponentesDiagram),
};
for (const [k, el] of Object.entries(diag)) w(`assets/diagramas/${k}.svg`, svg(el).replace('width="100%"', 'width="1280" height="680"'));

// ---------- Plantilla de certificado ----------
w("certificados/plantilla-certificado.svg", `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1123" height="794" viewBox="0 0 1123 794"><rect width="1123" height="794" fill="#fff"/><rect x="20" y="20" width="1083" height="754" fill="none" stroke="${BRAND.colors.grafito}" stroke-width="14"/>
<text x="561" y="150" text-anchor="middle" font-family="Inter,Arial" font-size="22" font-weight="700" letter-spacing="6" fill="${BRAND.colors.naranja}">CERTIFICADO PRIVADO DE FINALIZACIÓN</text>
<text x="561" y="230" text-anchor="middle" font-family="Inter,Arial" font-size="20" fill="#51606c">PLADUR 360 certifica que</text>
<text x="561" y="310" text-anchor="middle" font-family="Inter,Arial" font-size="52" font-weight="800" fill="${BRAND.colors.grafito}">{{NOMBRE_ALUMNO}}</text>
<text x="561" y="370" text-anchor="middle" font-family="Inter,Arial" font-size="20" fill="#51606c">ha completado la formación</text>
<text x="561" y="430" text-anchor="middle" font-family="Inter,Arial" font-size="34" font-weight="800" fill="${BRAND.colors.grafito}">{{MODULO}}</text>
<text x="561" y="480" text-anchor="middle" font-family="Inter,Arial" font-size="18" fill="#51606c">Calificación del examen final: {{NOTA}}</text>
<text x="120" y="650" font-family="Inter,Arial" font-size="16" fill="${BRAND.colors.grafito}">Fecha: {{FECHA}}</text><text x="1000" y="650" text-anchor="end" font-family="Inter,Arial" font-size="16" fill="${BRAND.colors.grafito}">Código: {{CODIGO}}</text>
<text x="561" y="730" text-anchor="middle" font-family="Inter,Arial" font-size="13" fill="#6b7782">Certificado privado de finalización. No constituye título oficial ni acredita competencia profesional reglada.</text></svg>`);

// ---------- Guion para producción de vídeo ----------
let t = 0;
let md = `# Animación «Construcción de un tabique PYL desde cero» — Guion de producción\n\nDuración total: **${Math.floor(TOTAL_DUR / 60)}:${String(TOTAL_DUR % 60).padStart(2, "0")}** · 12 escenas · Narración en español neutro.\n\n> Este guion es la **fuente única** de la animación interactiva del campus (\`animaciones/tabique.ts\`).\n> No se ha renderizado vídeo en este MVP. Para producir el vídeo: grabar la narración (voz profesional o síntesis de voz con revisión), capturar la escena 3D del campus escena a escena (o reproducir la geometría en Blender/herramienta equivalente) y montar con los tiempos de abajo.\n> **Regla de contenido:** ninguna cifra técnica (separaciones, espesores, distancias de tornillos) se menciona como universal; si aparece, debe proceder de la ficha del sistema.\n\n`;
for (const s of TABIQUE_SCENES) {
  const fmt = (x: number) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, "0")}`;
  md += `## Escena ${s.n} — ${s.title}  (${fmt(t)} – ${fmt(t + s.dur)}, ${s.dur} s)\n\n**Rótulo en pantalla:** ${s.caption}\n\n**Narración:** ${s.narration}\n\n**Indicaciones de realización:** ${s.videoNotes}\n\n**Cámara (campus):** posición ${JSON.stringify(s.cam.pos)} → objetivo ${JSON.stringify(s.cam.target)}\n\n---\n\n`;
  t += s.dur;
}
w("animaciones/GUION_VIDEO_tabique.md", md);
w("animaciones/README.md", `# Animaciones técnicas\n\n- \`tabique.ts\`: definición de las 12 escenas (narración, cámara, estado de cada capa). Fuente única.\n- \`GUION_VIDEO_tabique.md\`: guion generado para producción de vídeo con herramientas audiovisuales.\n- Reproductor 3D interactivo: \`components/three/TabiqueAnimation.tsx\` (React Three Fiber). Narración opcional con la voz del navegador.\n\nRegenerar el guion: \`npm run generate:assets\`.\n`);

// ---------- Contenido de la lección 1 en JSON (lo consumen los scripts de PDF/PPTX) ----------
import { m1l1 } from "../courses/m1l1";
w("courses/m1l1.json", JSON.stringify({ course: COURSE, module: MODULES[0].title, lesson: m1l1 }, null, 2));
w("courses/m1l1_guion_profesor.md", m1l1.guion ?? "");
console.log("Assets generados.");

// ---------- Examen de la lección 1 (para solucionario) ----------
w("evaluaciones/M1L1_examen.json", JSON.stringify(m1l1.quiz, null, 2));
