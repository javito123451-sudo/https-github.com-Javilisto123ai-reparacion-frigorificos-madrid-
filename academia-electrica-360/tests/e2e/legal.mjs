import { createRequire } from "node:module";
const require = createRequire(import.meta.url); const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const BASE = process.env.BASE_URL || "http://localhost:3100"; let bad = 0;
const check = (n, ok, x = "") => { console.log(`${ok ? "PASS" : "FAIL"}  ${n}${x ? " — " + x : ""}`); if (!ok) bad++; };
const b = await chromium.launch(); const p = await (await b.newContext()).newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
for (const [path, h, must] of [["/aviso-legal", "Aviso legal", /no es un centro de formación acreditado/], ["/privacidad", "Política de privacidad", /No recibimos ni almacenamos datos de tarjeta/], ["/condiciones", "Condiciones", /retira automáticamente/], ["/cookies", "Política de cookies", /ae360_session/], ["/acceso", "Ya has comprado", /mismo correo/]]) {
  const r = await p.goto(BASE + path); const t = await p.innerText("body");
  check(`${path} responde 200 y contiene su contenido`, r.status() === 200 && t.includes(h) && must.test(t));
}
await p.goto(BASE + "/privacidad"); const t = await p.innerText("body");
check("Muestra aviso de borrador y marcadores PENDIENTE mientras no se revise", /Borrador pendiente de revisión legal/.test(t) && /PENDIENTE/.test(t));
await p.goto(BASE + "/"); const home = await p.innerText("body");
check("Landing: ya no dice que solo está la lección 1", !/Lección 1 «¿Qué es la electricidad\?» está completa/.test(home) && /Módulo 1 «Fundamentos» \(4 lecciones\)/.test(home));
check("Landing enlaza a textos legales y a «Ya he comprado»", ["Aviso legal", "Privacidad", "Condiciones", "Cookies", "Ya he comprado"].every((x) => home.includes(x)));
await p.screenshot({ path: new URL("./screens/21-legal.png", import.meta.url).pathname });
check("Sin errores JS", errs.length === 0, errs.join("|")); await b.close(); process.exit(bad ? 1 : 0);
