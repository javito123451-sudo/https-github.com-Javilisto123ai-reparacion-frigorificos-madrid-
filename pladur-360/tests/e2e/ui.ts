/**
 * Pruebas de interfaz con Playwright contra un servidor ya en marcha (por defecto http://localhost:3360, BD de desarrollo).
 * Uso: PLAYWRIGHT_PATH=/ruta/a/playwright npx tsx tests/e2e/ui.ts
 */
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const BASE = process.env.BASE_URL || "http://localhost:3360";
let pass = 0, fail = 0;
const ok = (n: string, c: boolean, x = "") => { c ? pass++ : fail++; console.log(`${c ? "PASS" : "FAIL"}  ${n} ${c ? "" : x}`); };

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const ctx = await b.newContext({ viewport: { width: 1360, height: 860 } });
  const p = await ctx.newPage(); const errs: string[] = [];
  p.on("pageerror", (e: Error) => errs.push(e.message));
  const email = `ui${Date.now()}@pladur360.test`;
  await p.goto(BASE + "/registro");
  await p.fill("#name", "Alumno UI"); await p.fill("#email", email); await p.fill("#password", "Segura12345");
  await p.click("form button"); await p.waitForURL(/campus/, { timeout: 20000 });
  ok("registro desde la interfaz → campus", /campus/.test(p.url()));

  // Laboratorio 1: orden de montaje
  await p.goto(BASE + "/campus/laboratorio/montaje", { waitUntil: "networkidle" });
  await p.click('[data-testid="step-montante"]');
  ok("montante antes de canales → error explicado", /Primero/.test(await p.textContent('[data-testid="lab-msg"]') ?? ""));
  for (const id of ["step-replanteo", "step-canales", "step-montantes-todos", "step-aislamiento", "step-placaA", "step-torA", "step-placaB", "step-torB", "step-juntas"]) {
    await p.click(`[data-testid="${id}"]`);
  }
  // si la ficha admite 2 capas, completar la segunda
  for (let i = 0; i < 2 && !(await p.$('[data-testid="lab-complete"]')); i++) {
    for (const id of ["step-placaA", "step-torA", "step-placaB", "step-torB", "step-juntas"]) { const el = await p.$(`[data-testid="${id}"]:not([disabled])`); if (el) await el.click(); }
  }
  await p.waitForSelector('[data-testid="lab-complete"]', { timeout: 5000 }).catch(() => {});
  ok("montaje completo muestra el mensaje final", !!(await p.$('[data-testid="lab-complete"]')));
  await p.click('[data-testid="toggle-corte"]');
  ok("vista de corte activable", (await p.getAttribute('[data-testid="toggle-corte"]', "aria-pressed")) === "true");
  await p.click('[data-testid="pick-canal"]');
  ok("información de componente", !!(await p.$('[data-testid="part-info"]')));
  await p.waitForTimeout(500);
  const lab = await p.evaluate(async () => (await fetch("/api/lab", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tool: "montaje_completo" }) })).json());
  ok("hito de montaje registrado una sola vez (puntos ya concedidos)", lab.points === 0);

  // Lección: marcar lectura, actividad y test desde la UI
  await p.goto(BASE + "/campus/leccion/1", { waitUntil: "networkidle" });
  ok("pantalla de lección con animación 3D", !!(await p.$('[data-testid="tabique-animation"]')));
  ok("botones de descarga presentes", !!(await p.$('[data-testid="dl-pdf"]')) && !!(await p.$('[data-testid="dl-pptx"]')));
  await p.click('[data-testid="mark-reading"]'); await p.waitForTimeout(600);
  ok("lectura marcada persiste tras recargar", await (async () => { await p.reload({ waitUntil: "networkidle" }); return /Lectura/i.test(await p.textContent("body") ?? ""); })());
  ok("sin errores JS en la sesión", errs.length === 0, errs.join(" | "));
  console.log(`\nUI PASS ${pass} / FAIL ${fail}`);
  await b.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
