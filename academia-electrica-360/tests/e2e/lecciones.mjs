// Recorre las lecciones 1.2–1.4 como alumno: página, diapositivas e ilustraciones, apuntes y descargas.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url); const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const BASE = process.env.BASE_URL || "http://localhost:3100"; const SHOTS = new URL("./screens/", import.meta.url).pathname; let bad = 0;
const check = (n, ok, x = "") => { console.log(`${ok ? "PASS" : "FAIL"}  ${n}${x ? " — " + x : ""}`); if (!ok) bad++; };
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
await p.goto(BASE + "/login"); await p.fill("#email", "alumno@academia360.test"); await p.fill("#password", "Alumno360-Demo!2026");
await Promise.all([p.waitForURL((u) => !u.pathname.startsWith("/login")), p.click("button:has-text('Entrar')")]);
const errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("response", (r) => { if (r.status() >= 400 && !r.url().includes("favicon")) errs.push(r.status() + " " + r.url()); });
for (const [slug, n, title] of [["magnitudes-electricas", 14, "Magnitudes"], ["el-circuito-electrico", 14, "circuito"], ["unidades-y-prefijos", 13, "Unidades"]]) {
  await p.goto(`${BASE}/campus/lecciones/electricidad-desde-cero/${slug}`);
  check(`Lección ${slug} abre`, (await p.innerText("h1")).toLowerCase().includes(title.toLowerCase()), await p.innerText("h1"));
  const next = p.getByRole("button", { name: /Diapositiva siguiente/ }); let k = 0; let broken = 0;
  while (await next.isEnabled() && k < 40) { const img = p.locator("img[src^='/illustrations/']").first(); if (await img.count()) { await img.evaluate((i) => new Promise((r) => (i.complete ? r() : (i.onload = i.onerror = r)))); if (!(await img.evaluate((i) => i.naturalWidth > 0))) broken++; } await next.click(); k++; }
  check(`  ${slug}: recorre ${n} diapositivas sin ilustraciones rotas`, k === n - 1 && broken === 0, `${k + 1} diapositivas, ${broken} rotas`);
  await p.screenshot({ path: SHOTS + `19-${slug}.png` });
  const mark = p.getByRole("button", { name: /Marcar clase como vista/ }); if (await mark.count()) await mark.click(); await p.waitForSelector("text=Clase vista", { timeout: 10000 });
  const links = await p.$$eval("a[href^='/api/resources/']", (as) => as.map((a) => a.getAttribute("href"))); let ok = 0;
  for (const h of links) { const r = await p.request.get(BASE + h); const body = await r.body(); if (r.ok() && body.slice(0, 4).toString() === "%PDF" || r.ok() && h && body.length > 1000) ok++; }
  check(`  ${slug}: ${links.length} descargas correctas`, links.length === 3 && ok === 3, `${ok}/${links.length}`);
  const ex = await p.$$eval("a[href^='/campus/examenes/']", (as) => as.map((a) => a.getAttribute("href"))); check(`  ${slug}: enlaza examen`, ex.length >= 1);
}
await p.goto(BASE + "/campus/cursos/electricidad-desde-cero"); const t = await p.innerText("body");
check("Curso: 4 lecciones disponibles y el resto pendiente de producción", (t.match(/pendiente de producci/gi) || []).length >= 20, `${(t.match(/pendiente de producci/gi) || []).length} pendientes`);
check("Sin errores JS ni recursos con error HTTP", errs.length === 0, errs.slice(0, 3).join(" | "));
await b.close(); process.exit(bad ? 1 : 0);
