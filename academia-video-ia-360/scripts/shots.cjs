// Capturas de pantalla para revisión visual: node scripts/shots.cjs
const { chromium } = require("playwright");
const fs = require("fs");
const OUT = process.env.SHOTS_DIR || "/tmp/claude-0/s/239735251831/scratchpad/shots";
fs.mkdirSync(OUT, { recursive: true });
const BASE = "http://localhost:3360";
(async () => {
  const browser = await chromium.launch();
  for (const [name, vp] of [["desk", { width: 1366, height: 820 }], ["mob", { width: 390, height: 800 }]]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    const errs = []; p.on("pageerror", (e) => errs.push(String(e))); p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
    await p.goto(BASE + "/"); await p.waitForTimeout(2500); await p.screenshot({ path: `${OUT}/${name}-home.png` });
    await p.goto(BASE + "/entrar"); await p.fill("#email", "alumno@academia-video-ia.test"); await p.fill("#password", "Alumno-demo-2026!"); await p.click("button.btn-primary"); await p.waitForURL("**/campus");
    for (const [slug, path] of [["campus", "/campus"], ["leccion", "/campus/leccion/que-es-el-video-con-ia"], ["lab", "/campus/laboratorio"], ["ruleta", "/campus/ruleta"], ["cursos", "/campus/cursos"], ["biblioteca", "/campus/biblioteca"]]) {
      await p.goto(BASE + path); await p.waitForTimeout(700); await p.screenshot({ path: `${OUT}/${name}-${slug}.png`, fullPage: slug === "leccion" ? false : false });
    }
    console.log(name, "errores de consola:", errs.length, errs.slice(0, 3));
    await ctx.close();
  }
  await browser.close();
})();
