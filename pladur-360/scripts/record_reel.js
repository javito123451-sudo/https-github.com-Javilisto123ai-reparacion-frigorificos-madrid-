// Graba clips de pantalla REALES de la plataforma (Playwright). Uso: node scripts/record_reel.js <carpeta_salida> [BASE_URL]
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const fs = require("fs"), path = require("path");
const OUT = process.argv[2], BASE = process.argv[3] || "http://localhost:3360";
const W = 1280, H = 720;
const CURSOR = `(()=>{const d=document.createElement('div');d.style.cssText='position:fixed;z-index:99999;width:22px;height:22px;border-radius:50%;background:rgba(242,155,56,.85);border:2px solid #fff;pointer-events:none;left:-50px;top:-50px;transform:translate(-50%,-50%);box-shadow:0 0 0 6px rgba(242,155,56,.25)';
document.addEventListener('DOMContentLoaded',()=>document.body.appendChild(d));document.addEventListener('mousemove',e=>{d.style.left=e.clientX+'px';d.style.top=e.clientY+'px'},true);})()`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function scroll(p, px, steps = 30, ms = 60) { for (let i = 0; i < steps; i++) { await p.evaluate((d) => window.scrollBy(0, d), px / steps); await sleep(ms); } }
async function moveTo(p, sel) { const el = await p.$(sel); if (!el) return false; await el.scrollIntoViewIfNeeded(); const b = await el.boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 25 }); return b; }
async function click(p, sel, wait = 700) { if (await moveTo(p, sel)) { await sleep(250); await p.click(sel); await sleep(wait); } }

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  // sesión de alumno (sin grabar)
  const ctx0 = await browser.newContext({ viewport: { width: W, height: H } });
  const p0 = await ctx0.newPage();
  await p0.goto(BASE + "/login"); await p0.fill("#email", "alumno@pladur360.test"); await p0.fill("#password", "Alumno-Pladur360!"); await p0.click("form button"); await p0.waitForURL(/campus/);
  const state = await ctx0.storageState(); await ctx0.close();

  async function scene(name, fn, { auth = true } = {}) {
    const dir = path.join(OUT, "tmp_" + name + "_" + Date.now());
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, recordVideo: { dir, size: { width: W, height: H } }, storageState: auth ? state : undefined });
    await ctx.addInitScript(CURSOR);
    const p = await ctx.newPage(); const t0 = Date.now();
    try { await fn(p); } catch (e) { console.log("ERR", name, e.message.split("\n")[0]); }
    await ctx.close();
    const f = fs.readdirSync(dir)[0]; fs.renameSync(path.join(dir, f), path.join(OUT, name + ".webm"));
    console.log(name, ((Date.now() - t0) / 1000).toFixed(1) + "s");
  }

  await scene("a_landing", async (p) => { await p.goto(BASE + "/", { waitUntil: "networkidle" }); await sleep(2500); await scroll(p, 700, 40, 70); await sleep(1200); await scroll(p, 700, 40, 70); await sleep(1500); }, { auth: false });
  await scene("b_campus", async (p) => { await p.goto(BASE + "/campus", { waitUntil: "networkidle" }); await sleep(2500); await scroll(p, 350, 25, 80); await sleep(1500); });
  await scene("c_curso", async (p) => { await p.goto(BASE + "/campus/curso/pladur-desde-cero", { waitUntil: "networkidle" }); await sleep(2200); await scroll(p, 900, 50, 70); await sleep(1500); });
  await scene("d_animacion", async (p) => { await p.goto(BASE + "/campus/leccion/1", { waitUntil: "networkidle" }); await sleep(800);
    await moveTo(p, '[data-testid="tabique-animation"]'); await sleep(1200); await click(p, '[data-testid="anim-play"]', 600); await sleep(15000); });
  await scene("e_test", async (p) => { await p.goto(BASE + "/campus/leccion/2", { waitUntil: "networkidle" }); await sleep(600);
    const q = await p.$('[data-testid="quiz"]'); if (q) { await q.scrollIntoViewIfNeeded(); await sleep(1200);
      const groups = await p.$$('[data-testid="quiz"] fieldset, [data-testid="quiz"] [role="radiogroup"]');
      for (const g of groups.slice(0, 5)) { const opt = await g.$('label, [role="radio"], input[type="radio"]'); if (opt) { const b = await opt.boundingBox(); if (b) { await p.mouse.move(b.x + 20, b.y + b.height / 2, { steps: 20 }); await opt.click().catch(() => {}); await sleep(500); } } }
      await click(p, '[data-testid="quiz-submit"]', 2500); await scroll(p, 300, 20, 80); await sleep(1500); } });
  await scene("f_calculadora", async (p) => { await p.goto(BASE + "/campus/laboratorio/calculadora", { waitUntil: "networkidle" }); await sleep(2000);
    for (const [id, v] of [["calc-L", "6"], ["calc-H", "2.6"]]) { const el = await p.$(`[data-testid="${id}"]`); if (el) { await moveTo(p, `[data-testid="${id}"]`); await el.fill(""); await el.type(v, { delay: 180 }); await sleep(600); } }
    await scroll(p, 500, 30, 80); await sleep(2500); });
  await scene("g_montaje", async (p) => { await p.goto(BASE + "/campus/laboratorio/montaje", { waitUntil: "networkidle" }); await sleep(1800);
    await click(p, '[data-testid="step-montante"]', 1800);
    for (const id of ["step-canales", "step-montantes-todos", "step-placaA", "step-torA", "step-placaB", "step-torB", "step-juntas"]) { const el = await p.$(`[data-testid="${id}"]:not([disabled])`); if (el) await click(p, `[data-testid="${id}"]`, 1100); }
    await click(p, '[data-testid="toggle-corte"]', 2500); });
  await scene("h_modulo4", async (p) => { await p.goto(BASE + "/campus/curso/pladur-desde-cero", { waitUntil: "networkidle" }); await sleep(800);
    const links = await p.$$eval('a[href^="/campus/leccion/"]', (as) => as.map((a) => a.getAttribute("href")));
    await p.goto(BASE + links[links.length - 1], { waitUntil: "networkidle" }); await sleep(2000); await scroll(p, 900, 50, 70); await sleep(1500); });
  await scene("i_progreso", async (p) => { await p.goto(BASE + "/campus/progreso", { waitUntil: "networkidle" }); await sleep(2500); await scroll(p, 400, 30, 80); await sleep(1500); await p.goto(BASE + "/campus/examenes", { waitUntil: "networkidle" }); await sleep(2500); });
  await browser.close();
})();
