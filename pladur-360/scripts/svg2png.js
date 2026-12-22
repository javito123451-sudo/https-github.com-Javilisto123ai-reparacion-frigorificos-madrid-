// Convierte SVG → PNG con el Chromium de Playwright. Uso: node scripts/svg2png.js entrada.svg salida.png [ancho]
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const fs = require("fs"), path = require("path");
(async () => {
  const jobs = [];
  const args = process.argv.slice(2);
  if (args[0] === "--all") {
    for (const [dir, w] of [["assets/diagramas", 1280], ["brand", 960], ["assets/covers", 1280]]) for (const f of fs.readdirSync(dir)) if (f.endsWith(".svg")) jobs.push([path.join(dir, f), path.join(dir, f.replace(".svg", ".png")), w]);
  } else jobs.push([args[0], args[1], Number(args[2] || 1280)]);
  const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: 1 });
  for (const [i, o, w] of jobs) {
    const svg = fs.readFileSync(i, "utf8");
    await p.setViewportSize({ width: w, height: Math.round(w * 0.6) });
    await p.setContent(`<html><body style="margin:0;background:#fff"><div id=x style="width:${w}px">${svg.replace(/<\?xml.*?\?>/, "").replace(/width="[^"]*" height="[^"]*"/, `width="${w}"`)}</div></body></html>`);
    await (await p.$("#x")).screenshot({ path: o });
  }
  await b.close(); console.log("PNG:", jobs.length);
})();
