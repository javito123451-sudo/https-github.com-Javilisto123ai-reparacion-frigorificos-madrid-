// Genera logotipo, isotipo e ilustraciones técnicas (SVG con animaciones CSS/SMIL) y sus versiones PNG.
//   node assets/build-illustrations.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const NAVY = "#102B4E", GOLD = "#D8B66A", GRAY = "#65758B", WHITE = "#FFFFFF", LIGHT = "#F4F6FA";
const RED = "#D9484E", BLUE = "#2F7BE0", NEUT = "#9AA5B5";
const FONT = "font-family=\"Inter, 'Segoe UI', Helvetica, Arial, sans-serif\"";
const BOLT = "M0,-34 L-18,6 L-3,6 L-9,34 L18,-8 L2,-8 Z";

const svg = (w, h, body, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" ${FONT} ${extra}>${body}</svg>`;
const text = (x, y, s, { size = 22, fill = NAVY, weight = 400, anchor = "start" } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight}" text-anchor="${anchor}">${s}</text>`;
const lines = (x, y, arr, o = {}) => arr.map((l, i) => text(x, y + i * (o.lh ?? (o.size ?? 22) * 1.35), l, o)).join("");

// ---------- Marca ----------
const isoBody = (cx, cy, r, bg = NAVY, fg = GOLD) => `
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="${bg}"/>
  <g fill="none" stroke="${fg}" stroke-width="${r * 0.045}">
    <ellipse cx="${cx}" cy="${cy}" rx="${r * 0.82}" ry="${r * 0.32}"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${r * 0.82}" ry="${r * 0.32}" transform="rotate(60 ${cx} ${cy})"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${r * 0.82}" ry="${r * 0.32}" transform="rotate(120 ${cx} ${cy})"/>
  </g>
  <circle cx="${cx}" cy="${cy}" r="${r * 0.36}" fill="${bg}"/>
  <g transform="translate(${cx} ${cy}) scale(${r / 60})"><path d="${BOLT}" fill="${fg}" stroke="${bg}" stroke-width="2" stroke-linejoin="round"/></g>`;
const isotipo = svg(200, 200, isoBody(100, 100, 96));
const logo = (dark) => svg(760, 200, `
  ${dark ? `<rect width="760" height="200" fill="${NAVY}"/>` : ""}
  ${isoBody(100, 100, 84, dark ? "#0B1F3A" : NAVY, GOLD)}
  ${text(210, 100, "ACADEMIA", { size: 56, weight: 800, fill: dark ? WHITE : NAVY })}
  ${text(210, 156, "ELÉCTRICA", { size: 56, weight: 800, fill: dark ? WHITE : NAVY })}
  ${text(556, 156, "360", { size: 56, weight: 800, fill: GOLD })}
  ${text(212, 186, "COMPRENDE · APRENDE · DOMINA LA ELECTRICIDAD", { size: 13, weight: 600, fill: dark ? "#9FB0C8" : GRAY })}`);

// ---------- Ilustraciones ----------
const bg = (body) => `<rect width="960" height="540" fill="${LIGHT}"/>${body}`;
const title = (t, sub) => text(48, 62, t, { size: 34, weight: 800 }) + (sub ? text(48, 92, sub, { size: 18, fill: GRAY }) : "") + `<rect x="48" y="104" width="80" height="4" rx="2" fill="${GOLD}"/>`;

const portada = svg(960, 540, `
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${NAVY}"/><stop offset="1" stop-color="#0A1D38"/></linearGradient></defs>
  <rect width="960" height="540" fill="url(#g)"/>
  <g opacity=".14" fill="none" stroke="${GOLD}" stroke-width="2"><circle cx="760" cy="270" r="230"/><circle cx="760" cy="270" r="170"/><circle cx="760" cy="270" r="110"/></g>
  ${isoBody(760, 270, 120)}
  ${text(60, 120, "ACADEMIA ELÉCTRICA 360", { size: 22, weight: 700, fill: GOLD })}
  ${text(60, 150, "Electricidad desde cero · Módulo 1", { size: 18, fill: "#9FB0C8" })}
  ${text(60, 270, "Lección 1", { size: 30, weight: 600, fill: GOLD })}
  ${lines(60, 330, ["¿Qué es la", "electricidad?"], { size: 64, weight: 800, fill: WHITE, lh: 72 })}
  ${text(60, 480, "Comprende. Aprende. Domina la electricidad.", { size: 20, fill: "#9FB0C8" })}`);

const nucleusSpots = [[-14, -16, "P"], [14, -16, "N"], [-26, 6, "N"], [0, 4, "P"], [26, 6, "N"], [-12, 26, "N"], [14, 26, "P"]];
const atomo = svg(960, 540, bg(`
  ${title("El átomo: núcleo y corteza", "Modelo simplificado (átomo de litio: 3 protones, 4 neutrones, 3 electrones)")}
  <g transform="translate(400 320)">
    <circle r="190" fill="none" stroke="#D6DCE7" stroke-dasharray="4 6"/>
    <circle r="100" fill="none" stroke="#B9C4D6" stroke-width="2"/>
    <circle r="170" fill="none" stroke="#B9C4D6" stroke-width="2"/>
    <g>
      <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="5s" repeatCount="indefinite"/>
      <circle cx="100" cy="0" r="12" fill="${BLUE}"/><text x="100" y="5" font-size="16" fill="#fff" text-anchor="middle" font-weight="700">−</text>
      <circle cx="-100" cy="0" r="12" fill="${BLUE}"/><text x="-100" y="5" font-size="16" fill="#fff" text-anchor="middle" font-weight="700">−</text>
    </g>
    <g>
      <animateTransform attributeName="transform" type="rotate" from="0" to="-360" dur="9s" repeatCount="indefinite"/>
      <circle cx="170" cy="0" r="12" fill="${BLUE}"/><text x="170" y="5" font-size="16" fill="#fff" text-anchor="middle" font-weight="700">−</text>
    </g>
    ${nucleusSpots.map(([x, y, k]) => `<circle cx="${x}" cy="${y}" r="15" fill="${k === "P" ? RED : NEUT}" stroke="#fff" stroke-width="2"/>${k === "P" ? `<text x="${x}" y="${y + 5}" font-size="16" fill="#fff" text-anchor="middle" font-weight="700">+</text>` : ""}`).join("")}
  </g>
  <g>
    <line x1="430" y1="310" x2="640" y2="190" stroke="${GRAY}"/><circle cx="640" cy="190" r="4" fill="${GRAY}"/>
    ${text(652, 186, "Protón (+)", { size: 22, weight: 700, fill: RED })}${text(652, 210, "carga positiva · en el núcleo", { size: 16, fill: GRAY })}
    <line x1="445" y1="338" x2="640" y2="290" stroke="${GRAY}"/><circle cx="640" cy="290" r="4" fill="${GRAY}"/>
    ${text(652, 286, "Neutrón", { size: 22, weight: 700, fill: "#6B778A" })}${text(652, 310, "sin carga · en el núcleo", { size: 16, fill: GRAY })}
    <line x1="570" y1="320" x2="640" y2="390" stroke="${GRAY}"/><circle cx="640" cy="390" r="4" fill="${GRAY}"/>
    ${text(652, 392, "Electrón (−)", { size: 22, weight: 700, fill: BLUE })}${text(652, 416, "carga negativa · en la corteza", { size: 16, fill: GRAY })}
  </g>
  ${text(48, 512, "Fuera de escala: el núcleo es unas 100 000 veces más pequeño que el átomo. Átomo neutro: nº de protones = nº de electrones.", { size: 15, fill: GRAY })}`));

const charge = (cx, cy, s, c) => `<circle cx="${cx}" cy="${cy}" r="34" fill="${c}"/><text x="${cx}" y="${cy + 12}" font-size="40" fill="#fff" text-anchor="middle" font-weight="800">${s}</text>`;
const arrow = (x1, y, x2, col = NAVY) => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${col}" stroke-width="5"/><path d="M${x2} ${y} l${x2 > x1 ? -14 : 14} -9 v18 z" fill="${col}"/>`;
const cargas = svg(960, 540, bg(`
  ${title("Cargas eléctricas: se atraen o se repelen", "Ley fundamental de la electrostática (cualitativa)")}
  ${[["Cargas iguales (+ +)", "se REPELEN", RED, RED, true, 40], ["Cargas iguales (− −)", "se REPELEN", BLUE, BLUE, true, 360], ["Cargas distintas (+ −)", "se ATRAEN", RED, BLUE, false, 680]].map(([t, r, c1, c2, rep, x], i) => `
    <g transform="translate(${x} 170)"><rect width="240" height="290" rx="18" fill="#fff" stroke="#DCE2EC"/>
      ${text(120, 40, t, { size: 18, weight: 700, anchor: "middle" })}
      ${charge(60, 130, i === 1 ? "−" : "+", c1)}${charge(180, 130, i === 0 ? "+" : "−", c2)}
      ${rep ? arrow(40, 200, 8, GOLD) + arrow(200, 200, 232, GOLD) : arrow(8, 200, 100, GOLD) + arrow(232, 200, 140, GOLD)}
      ${text(120, 262, r, { size: 24, weight: 800, anchor: "middle", fill: NAVY })}
    </g>`).join("")}
  ${text(48, 512, "Esta fuerza explica la electricidad estática y por qué los electrones se mueven por un circuito.", { size: 16, fill: GRAY })}`));

const estatica = svg(960, 540, bg(`
  ${title("Electricidad estática", "Al frotar dos materiales se transfieren electrones; los protones no se mueven")}
  <g transform="translate(70 150)">
    <rect x="0" y="40" width="190" height="150" rx="14" fill="#C9B79C"/>${text(95, 125, "Lana", { size: 24, weight: 700, anchor: "middle" })}
    ${text(95, 220, "queda con carga +", { size: 16, anchor: "middle", fill: RED })}
    ${text(95, 242, "(le faltan electrones)", { size: 14, anchor: "middle", fill: GRAY })}
    <ellipse cx="420" cy="115" rx="90" ry="105" fill="#E9C46A" opacity=".95"/><path d="M420 218 l-10 20 h20z" fill="#E9C46A"/>
    ${text(420, 112, "Globo", { size: 24, weight: 700, anchor: "middle" })}
    ${text(420, 270, "queda con carga −", { size: 16, anchor: "middle", fill: BLUE })}
    ${text(420, 292, "(le sobran electrones)", { size: 14, anchor: "middle", fill: GRAY })}
    ${[0, 1, 2].map((i) => `<g><animateMotion dur="2.4s" begin="${-i * 0.8}s" repeatCount="indefinite" path="M200,${95 + i * 30} L330,${95 + i * 30}"/><circle r="11" fill="${BLUE}"/><text font-size="16" fill="#fff" font-weight="700" text-anchor="middle" dy="5">−</text></g>`).join("")}
  </g>
  <g transform="translate(650 130)"><rect width="250" height="330" rx="16" fill="#fff" stroke="#DCE2EC"/>
    ${text(125, 40, "Efecto en la pared", { size: 20, weight: 700, anchor: "middle" })}
    <rect x="150" y="60" width="90" height="250" fill="#E4E9F2"/>
    ${[90, 130, 170, 210, 250].map((y) => `<circle cx="168" cy="${y}" r="9" fill="${RED}"/><circle cx="222" cy="${y}" r="9" fill="${BLUE}"/>`).join("")}
    <ellipse cx="85" cy="185" rx="55" ry="68" fill="#E9C46A"/>${text(85, 190, "−  −", { size: 24, anchor: "middle", fill: BLUE, weight: 800 })}
    
  </g>
  ${lines(48, 492, ["El globo cargado repele los electrones de la superficie de la pared y atrae sus cargas positivas: queda “pegado”.", "Si se acumula mucha carga puede saltar una chispa al tocar un objeto: es una descarga electrostática."], { size: 15, fill: GRAY, lh: 22 })}`));

const loop = `M200,300 L200,400 L760,400 L760,150 L200,150 L200,250`;
const corriente = svg(960, 540, bg(`
  ${title("La corriente eléctrica", "Electrones en movimiento ordenado dentro de un circuito cerrado")}
  <g fill="none" stroke="${NAVY}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M200,250 L200,150 L760,150 L760,205 M760,295 L760,400 L200,400 L200,300"/></g>
  <g stroke="${NAVY}" stroke-width="6"><line x1="170" y1="250" x2="230" y2="250"/><line x1="182" y1="300" x2="218" y2="300" stroke-width="10"/></g>
  ${text(246, 256, "+", { size: 30, weight: 800, fill: RED })}${text(246, 314, "−", { size: 36, weight: 800, fill: BLUE })}
  ${text(150, 280, "Batería", { size: 18, weight: 700, anchor: "end" })}
  <circle cx="760" cy="250" r="45" fill="#FFF3C4" stroke="${NAVY}" stroke-width="5"><animate attributeName="fill" values="#FFF3C4;#FFE27A;#FFF3C4" dur="2s" repeatCount="indefinite"/></circle>
  <path d="M735 270 q8 -40 12 -10 q8 -30 14 -12 q6 -20 14 10 q4 8 4 14" fill="none" stroke="${NAVY}" stroke-width="3"/>
  ${text(830, 256, "Bombilla", { size: 18, weight: 700 })}
  ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<circle r="9" fill="${BLUE}"><animateMotion dur="8s" begin="${-i}s" repeatCount="indefinite" path="${loop}"/></circle>`).join("")}
  <path d="M330 205 H600" stroke="${GOLD}" stroke-width="4" stroke-dasharray="10 8"/><path d="M606 205 l-16 -10 v20z" fill="${GOLD}"/>
  ${text(465, 188, "Sentido CONVENCIONAL de la corriente (+ → −)", { size: 16, weight: 700, fill: "#9A7A2E", anchor: "middle" })}
  <path d="M600 345 H330" stroke="${BLUE}" stroke-width="4" stroke-dasharray="10 8"/><path d="M324 345 l16 -10 v20z" fill="${BLUE}"/>
  ${text(465, 330, "Movimiento REAL de los electrones (− → +)", { size: 16, weight: 700, fill: BLUE, anchor: "middle" })}
  ${text(48, 512, "Intensidad: I = Q / t   ·   1 amperio (A) = 1 culombio por segundo", { size: 17, weight: 600 })}`));

const lattice = (x, y, free) => {
  const atoms = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) atoms.push([x + c * 62, y + r * 62]);
  const dots = free
    ? [[0, 18], [1, 40], [2, 62], [3, 84], [4, 106], [5, 128]].map(([i, dy], k) => `<circle r="6" fill="${BLUE}"><animateMotion dur="${3 + k * 0.5}s" repeatCount="indefinite" path="M${x - 20},${y + dy} L${x + 250},${y + dy + (k % 2 ? 22 : -14)} L${x - 20},${y + dy}"/></circle>`).join("")
    : atoms.map(([ax, ay]) => `<circle cx="${ax + 16}" cy="${ay - 12}" r="6" fill="${BLUE}"/>`).join("");
  return atoms.map(([ax, ay]) => `<circle cx="${ax}" cy="${ay}" r="20" fill="${free ? "#C5CEDD" : "#D8DDE6"}" stroke="#fff" stroke-width="2"/><text x="${ax}" y="${ay + 6}" font-size="18" fill="${RED}" text-anchor="middle" font-weight="800">+</text>`).join("") + dots;
};
const conductores = svg(960, 540, bg(`
  ${title("Materiales conductores y aislantes", "La diferencia está en lo libres que son sus electrones")}
  <g transform="translate(40 150)"><rect width="430" height="340" rx="18" fill="#fff" stroke="#DCE2EC"/>
    ${text(215, 40, "CONDUCTORES", { size: 22, weight: 800, anchor: "middle", fill: "#1D6B3A" })}
    ${text(215, 64, "electrones libres que se mueven", { size: 15, anchor: "middle", fill: GRAY })}
    <g transform="translate(60 90)">${lattice(0, 0, true)}</g>
    ${text(215, 310, "Cobre · aluminio · plata · oro · agua con sales", { size: 15, anchor: "middle", weight: 600 })}
    ${text(215, 330, "(¡y el cuerpo humano!)", { size: 14, anchor: "middle", fill: RED, weight: 700 })}</g>
  <g transform="translate(490 150)"><rect width="430" height="340" rx="18" fill="#fff" stroke="#DCE2EC"/>
    ${text(215, 40, "AISLANTES", { size: 22, weight: 800, anchor: "middle", fill: "#8A2B2B" })}
    ${text(215, 64, "electrones ligados a sus átomos", { size: 15, anchor: "middle", fill: GRAY })}
    <g transform="translate(60 90)">${lattice(0, 0, false)}</g>
    ${text(215, 310, "Plástico · goma · vidrio · cerámica · madera seca", { size: 15, anchor: "middle", weight: 600 })}
    ${text(215, 330, "No son perfectos: la humedad y la tensión alta los degradan", { size: 14, anchor: "middle", fill: GRAY })}</g>`));

const circuitMini = (x, closed) => `<g transform="translate(${x} 150)"><rect width="430" height="330" rx="18" fill="#fff" stroke="#DCE2EC"/>
  ${text(215, 40, closed ? "CIRCUITO CERRADO" : "CIRCUITO ABIERTO", { size: 22, weight: 800, anchor: "middle", fill: closed ? "#1D6B3A" : "#8A2B2B" })}
  <g fill="none" stroke="${NAVY}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M70 150 V80 H200 M270 80 H360 V120 M360 200 V250 H70 V190"/></g>
  <g stroke="${NAVY}" stroke-width="5"><line x1="48" y1="150" x2="92" y2="150"/><line x1="58" y1="190" x2="82" y2="190" stroke-width="9"/></g>
  <circle cx="200" cy="80" r="0"/>
  <circle cx="235" cy="80" r="6" fill="${NAVY}"/><circle cx="200" cy="80" r="6" fill="${NAVY}"/>
  <line x1="200" y1="80" x2="${closed ? 235 : 228}" y2="${closed ? 80 : 50}" stroke="${NAVY}" stroke-width="5" stroke-linecap="round"/>
  <line x1="235" y1="80" x2="270" y2="80" stroke="${NAVY}" stroke-width="5"/>
  <circle cx="360" cy="160" r="38" fill="${closed ? "#FFE27A" : "#E3E7EF"}" stroke="${NAVY}" stroke-width="5">${closed ? `<animate attributeName="r" values="38;42;38" dur="1.6s" repeatCount="indefinite"/>` : ""}</circle>
  ${closed ? [0, 1, 2, 3].map((i) => `<circle r="7" fill="${BLUE}"><animateMotion dur="5s" begin="${-i * 1.25}s" repeatCount="indefinite" path="M70,190 V250 H360 V200 M360,120 V80 H70 V150 Z"/></circle>`).join("") : ""}
  ${lines(215, 285, closed ? ["El camino está completo:", "los electrones circulan y la bombilla luce."] : ["El interruptor abierto interrumpe el camino:", "no circula corriente y la bombilla no luce."], { size: 15, anchor: "middle", fill: GRAY, lh: 20 })}
  </g>`;
const circuito = svg(960, 540, bg(`${title("Circuito abierto y circuito cerrado", "La corriente solo circula si existe un camino cerrado")}${circuitMini(40, false)}${circuitMini(490, true)}`));

const seguridad = svg(960, 540, bg(`
  ${title("Seguridad eléctrica: lo primero", "La electricidad es útil… y puede ser mortal")}
  <g transform="translate(70 170)"><path d="M130 0 L260 230 H0 Z" fill="${GOLD}" stroke="${NAVY}" stroke-width="10" stroke-linejoin="round"/>
    <g transform="translate(130 140) scale(2.1)"><path d="${BOLT}" fill="${NAVY}"/></g></g>
  ${[[["La corriente que atraviesa el cuerpo puede causar", "quemaduras, paro cardiaco o la muerte."], 175], [["Nunca manipules enchufes, cables ni aparatos", "conectados a la red eléctrica."], 245], [["El agua y la humedad aumentan el riesgo:", "no mezcles electricidad y agua."], 315], [["Los simuladores del campus son VIRTUALES.", "No sustituyen la práctica supervisada."], 385]].map(([t, y]) => `<circle cx="400" cy="${y - 6}" r="9" fill="${GOLD}"/>` + lines(424, y, t, { size: 19, fill: NAVY, weight: 500, lh: 26 })).join("")}
  <rect x="380" y="430" width="540" height="84" rx="12" fill="${NAVY}"/>
  ${lines(402, 462, ["Ante un accidente: no toques a la persona si sigue en contacto", "con la corriente; corta la alimentación solo si es seguro y llama al 112."], { size: 15, fill: WHITE, lh: 24 })}`));

const resumen = svg(960, 540, bg(`
  ${title("Resumen de la lección")}
  ${[["1", "Átomo", "Núcleo (protones +, neutrones) y corteza (electrones −)."], ["2", "Estática", "Se acumula carga al transferirse electrones por frotamiento."], ["3", "Corriente", "Movimiento ordenado de cargas en un circuito cerrado. I = Q / t."], ["4", "Materiales", "Conductores: electrones libres. Aislantes: electrones ligados."], ["5", "Seguridad", "La electricidad real es peligrosa: aprende, respeta y no improvises."]].map(([n, t, d], i) => `
    <g transform="translate(60 ${140 + i * 70})"><circle cx="24" cy="24" r="24" fill="${NAVY}"/>${text(24, 33, n, { size: 24, weight: 800, fill: GOLD, anchor: "middle" })}
    ${text(76, 20, t, { size: 22, weight: 800 })}${text(76, 46, d, { size: 17, fill: GRAY })}</g>`).join("")}`));

const out = { "00-portada": portada, "01-atomo": atomo, "02-cargas": cargas, "03-estatica": estatica, "04-corriente": corriente, "05-conductores-aislantes": conductores, "06-circuito-abierto-cerrado": circuito, "07-seguridad": seguridad, "08-resumen": resumen };
fs.mkdirSync(path.join(here, "illustrations"), { recursive: true });
fs.mkdirSync(path.join(here, "brand"), { recursive: true });
fs.mkdirSync(path.join(root, "public/illustrations"), { recursive: true });
fs.mkdirSync(path.join(root, "public/brand"), { recursive: true });
for (const [k, v] of Object.entries(out)) {
  fs.writeFileSync(path.join(here, "illustrations", k + ".svg"), v);
  fs.writeFileSync(path.join(root, "public/illustrations", k + ".svg"), v);
}
const brand = { isotipo, logo: logo(false), "logo-blanco": logo(true) };
for (const [k, v] of Object.entries(brand)) {
  fs.writeFileSync(path.join(here, "brand", k + ".svg"), v);
  fs.writeFileSync(path.join(root, "public/brand", k + ".svg"), v);
}
fs.writeFileSync(path.join(root, "public/favicon.svg"), isotipo);
fs.mkdirSync(path.join(here, "png"), { recursive: true });

// PNG (fotograma estático) para PowerPoint y PDF
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 });
for (const [k, v] of [...Object.entries(out), ["brand-isotipo", isotipo], ["brand-logo", brand.logo], ["brand-logo-blanco", brand["logo-blanco"]]]) {
  const m = v.match(/viewBox="0 0 (\d+) (\d+)"/);
  await page.setViewportSize({ width: +m[1], height: +m[2] });
  await page.setContent(`<html><body style="margin:0">${v}</body></html>`);
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(here, "png", k + ".png"), omitBackground: false });
}
await browser.close();
console.log("Ilustraciones generadas:", Object.keys(out).length, "+ marca");
