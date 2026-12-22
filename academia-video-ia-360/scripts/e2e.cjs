// Prueba de extremo a extremo en navegador real: recorre los criterios de aceptación del MVP.
// Requiere servidor en :3360 (npm run build && npm start) y BD con seed. Uso: node scripts/e2e.cjs
const { chromium } = require("playwright");
const { Pool } = require("pg");
const fs = require("fs"), path = require("path");
const env = Object.fromEntries(fs.readFileSync(path.join(__dirname, "../.env"), "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.split("=")[0], l.slice(l.indexOf("=") + 1)]));
const db = new Pool({ connectionString: env.DATABASE_URL });
const BASE = process.env.TEST_BASE_URL || "http://localhost:3360";
const SHOTS = process.env.SHOTS_DIR || "/tmp/claude-0/s/239735251831/scratchpad/shots";
fs.mkdirSync(SHOTS, { recursive: true });
let n = 0, failed = 0;
const ok = (c, msg) => { n++; if (!c) { failed++; console.log("  ✗", msg); } else console.log("  ✓", msg); };
const email = `e2e${Date.now()}@alumno.test`;

async function answerUI(page, scope, type, data) {
  if (type === "mcq" || type === "case") await scope.locator('input[type="radio"]').nth(data.answer).check({ force: true });
  else if (type === "tf") await scope.locator("label", { hasText: data.answer ? "Verdadero" : "Falso" }).click();
  else if (type === "number") await scope.locator('input[inputmode="decimal"]').fill(String(data.answer));
  else if (type === "match") for (let i = 0; i < data.answer.length; i++) await scope.locator("select").nth(i).selectOption(String(data.answer[i]));
  else if (type === "order") {
    for (let i = 0; i < data.items.length; i++) {
      const target = data.items[i];
      for (let guard = 0; guard < 12; guard++) {
        const texts = await scope.locator("ol li span.flex-1").allInnerTexts();
        const idx = texts.indexOf(target);
        if (idx <= i) break;
        await scope.locator("ol li").nth(idx).locator("button", { hasText: "↑" }).click();
      }
    }
  }
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 820 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = []; page.on("pageerror", (e) => errors.push(String(e)));

  console.log("1. Registro y lección 1");
  await page.goto(BASE + "/registro");
  await page.fill("#name", "Alumna E2E"); await page.fill("#email", email); await page.fill("#password", "Clave-e2e-2026");
  await page.click("button.btn-primary"); await page.waitForURL("**/campus");
  ok(await page.locator("h1", { hasText: "Hola, Alumna" }).count() === 1, "registrada y dentro del campus");
  await page.goto(BASE + "/campus/leccion/que-es-el-video-con-ia");
  ok((await page.locator('[data-testid="objectives"] li').count()) >= 5, "la lección 1 muestra objetivos");
  ok(await page.locator("text=Los siete elementos").count() > 0 || await page.locator("text=siete elementos").count() > 0, "texto de apuntes visible");

  console.log("2. Presentación y descargas");
  const slide = page.locator("#slide-root");
  await slide.getByRole("button", { name: /Siguiente/ }).click();
  ok(await slide.locator("text=Qué vas a conseguir hoy").count() === 1, "la presentación avanza de diapositiva");
  const [dl] = await Promise.all([page.waitForEvent("download"), page.locator('a[href="/api/descargas/manual-leccion-1.pdf"]').click()]);
  const pdfPath = await dl.path(); const head = fs.readFileSync(pdfPath).subarray(0, 5).toString();
  ok(head === "%PDF-" && dl.suggestedFilename() === "manual-leccion-1.pdf", "descarga del manual PDF válido");
  const [dl2] = await Promise.all([page.waitForEvent("download"), page.locator('a[href="/api/descargas/presentacion-leccion-1.pptx"]').click()]);
  ok(fs.statSync(await dl2.path()).size > 20000, "descarga de la presentación PPTX");
  ok(await page.locator('a[href="/api/descargas/solucionario-profesor-leccion-1.pdf"]').count() === 0, "el alumno no ve los archivos del profesorado");

  console.log("3. Actividad");
  const act = JSON.parse(fs.readFileSync(path.join(__dirname, "../content/leccion-1/actividad.json"), "utf8"));
  const actSec = page.locator("section[aria-labelledby=act]");
  await answerUI(page, actSec, "match", { answer: act.data.answer.map((x, i) => (i === 0 ? (x + 1) % 7 : x)) });
  await page.click('[data-testid="activity-check"]');
  ok((await page.locator('[data-testid="activity-result"]').innerText()).includes("6 de 7"), "actividad con un error: 6 de 7, no se supera");
  await answerUI(page, actSec, "match", act.data);
  await page.click('[data-testid="activity-check"]');
  await page.waitForSelector("text=Actividad superada");
  ok(true, "actividad superada");
  await page.screenshot({ path: `${SHOTS}/e2e-actividad.png` });
  await page.reload(); await page.click('[data-testid="complete"]'); await page.waitForSelector('[data-testid="completed"]');
  ok(true, "lección marcada como completada");
  ok(await page.locator('[data-testid="next-lesson"]', { hasText: "pendiente de producción" }).count() === 1, "la siguiente lección figura como pendiente de producción");

  console.log("4. Laboratorio");
  await page.goto(BASE + "/campus/laboratorio");
  const sel = { sujeto: "robot", accion: "bailar", escenario: "ciudad", luz: "noche", plano: "primer", movimiento: "mano", estilo: "vhs", sonido: "musica" };
  const before = await page.locator('[data-testid="builder-prompt"]').innerText();
  for (const [k, v] of Object.entries(sel)) await page.selectOption(`#b-${k}`, v);
  const after = await page.locator('[data-testid="builder-prompt"]').innerText();
  ok(before !== after && /robot/i.test(after) && /neón/.test(after), "el prompt se escribe al elegir las piezas");
  ok(await page.locator("text=La escena es un boceto").count() === 1, "aviso visible: boceto, no vídeo de IA");
  ok(await page.getByText("PRIMER PLANO", { exact: true }).count() === 1, "la escena animada refleja el plano elegido");
  await page.screenshot({ path: `${SHOTS}/e2e-constructor.png` });
  await page.getByRole("button", { name: /Registrar reto/ }).click(); await page.waitForSelector("text=Reto del laboratorio conseguido");
  ok(true, "reto del constructor registrado con 7/7 elementos");
  await page.getByRole("tab", { name: "Revisor de prompts" }).click();
  await page.fill("#rv-text", "Un perro en la playa"); await page.getByRole("button", { name: "Revisar prompt" }).click();
  await page.waitForSelector('[data-testid="review-result"]');
  const sc = Number(await page.locator('[data-testid="review-score"]').innerText());
  ok(sc < 7 && (await page.locator("text=Cómo añadir lo que falta").count()) === 1, `el revisor señala lo que falta (${sc}/7)`);
  await page.getByRole("tab", { name: "Calculadora de créditos" }).click();
  await page.fill("#cc-monthly", "1000"); await page.fill("#cc-perClip", "20"); await page.fill("#cc-attempts", "3"); await page.fill("#cc-clips", "4");
  ok((await page.locator('[data-testid="calc-videos"]').innerText()) === "4" && (await page.locator('[data-testid="calc-left"]').innerText()) === "40" && (await page.locator('[data-testid="calc-cost"]').innerText()) === "240", "calculadora: 4 vídeos, coste 240, sobran 40");
  await page.getByRole("tab", { name: "Guion por clips" }).click();
  await page.fill("#cp-name", "Un zorro de peluche"); await page.fill("#cl-t-0", "camina y salta y baila");
  await page.fill("#cl-p-0", "un prado"); await page.fill("#cl-l-0", "luz de amanecer");
  await page.fill("#cl-p-1", "una playa");
  ok((await page.locator('[data-testid="clip-prompt"]').first().innerText()).startsWith("Un zorro de peluche"), "la ficha del personaje se añade sola al prompt");
  const warns = await page.locator('[data-testid="clip-warning"]').allInnerTexts();
  ok(warns.some((w) => /más de una acción/.test(w)), "avisa de más de una acción principal");
  ok(warns.some((w) => /cambia el lugar/i.test(w)), "avisa de cambio de lugar no intencionado");
  await page.waitForTimeout(1200);
  await page.reload(); await page.getByRole("tab", { name: "Guion por clips" }).click(); await page.waitForTimeout(500);
  ok((await page.inputValue("#cp-name")) === "Un zorro de peluche", "el guion por clips se guarda en la base de datos");

  console.log("5. Ruleta");
  await page.goto(BASE + "/campus/ruleta");
  const uid = (await db.query("SELECT id FROM users WHERE email=$1", [email])).rows[0].id;
  ok((await page.locator('[data-testid="points"]').innerText()) === "0", "marcador inicial a 0");
  await page.click('[data-testid="spin"]');
  await page.waitForSelector('[data-testid="challenge"]', { timeout: 9000 });
  let sp = (await db.query("SELECT s.id, s.double_prize, c.type, c.data FROM spins s JOIN challenges c ON c.id=s.challenge_id WHERE s.user_id=$1 AND s.answered_at IS NULL ORDER BY s.id DESC LIMIT 1", [uid])).rows[0];
  const gt = { quick: "mcq", truefalse: "tf", gap: "mcq", shot: "mcq", complete: "mcq", credits: "number", order: "order" }[sp.type];
  await page.screenshot({ path: `${SHOTS}/e2e-ruleta-reto.png` });
  await answerUI(page, page.locator('[data-testid="challenge"]'), gt, sp.type === "order" ? sp.data : sp.data);
  await page.click('[data-testid="answer"]'); await page.waitForSelector('[data-testid="roulette-result"]');
  const pts = Number(await page.locator('[data-testid="points"]').innerText());
  ok(pts >= 20 && (await page.locator("text=¡Acierto!").count()) === 1, `acierto: los puntos suben a ${pts} y se explica la respuesta`);
  ok((await page.locator('[data-testid="streak"]').innerText()) === "1", "la racha sube a 1");
  await page.screenshot({ path: `${SHOTS}/e2e-ruleta-resultado.png` });
  await page.reload();
  ok(Number(await page.locator('[data-testid="points"]').innerText()) === pts, "los puntos persisten tras recargar (base de datos)");
  const stateSound = await page.locator('[data-testid="sound-toggle"]').innerText();
  await page.click('[data-testid="sound-toggle"]');
  ok((await page.locator('[data-testid="sound-toggle"]').innerText()) !== stateSound, "botón para quitar el sonido");

  console.log("6. Examen");
  await page.goto(BASE + "/campus/examen/que-es-el-video-con-ia");
  await page.waitForSelector("text=Entregar examen");
  const qs = (await db.query("SELECT type, data FROM exam_questions WHERE lesson_id=(SELECT id FROM lessons WHERE slug='que-es-el-video-con-ia') ORDER BY position")).rows;
  const items = page.locator("ol.space-y-6 > li");
  for (let i = 0; i < qs.length; i++) await answerUI(page, items.nth(i), qs[i].type, qs[i].data);
  await page.click('[data-testid="exam-submit"]'); await page.waitForSelector('[data-testid="exam-result"]');
  ok((await page.locator('[data-testid="exam-score"]').innerText()).startsWith("10"), "examen: nota 10,0 con todas correctas");
  ok((await page.locator('[data-testid="exam-verdict"]').innerText()).includes("Aprobado"), "examen aprobado");
  await page.screenshot({ path: `${SHOTS}/e2e-examen.png` });

  console.log("7. Progreso y certificado");
  await page.goto(BASE + "/campus/progreso");
  ok(await page.locator("text=Examen ≥ 7").count() > 0 && (await page.locator('[data-testid="prog-Lecciones"]').innerText()) === "1/1", "mi progreso refleja 1/1 lecciones y el examen");
  await page.goto(BASE + "/campus/certificados");
  await page.click('[data-testid="issue-cert"]'); await page.waitForSelector('[data-testid="certificate"]');
  ok(await page.locator('[data-testid="cert-disclaimer"]', { hasText: "sin validez oficial" }).count() === 1, "certificado emitido, privado y sin validez oficial");
  await page.screenshot({ path: `${SHOTS}/e2e-certificado.png` });

  console.log("8. Administración");
  const actx = await browser.newContext({ viewport: { width: 1366, height: 820 } });
  const ap = await actx.newPage();
  await ap.goto(BASE + "/entrar"); await ap.fill("#email", env.ADMIN_EMAIL); await ap.fill("#password", env.ADMIN_PASSWORD); await ap.click("button.btn-primary"); await ap.waitForURL("**/campus");
  const lid = (await db.query("SELECT id FROM lessons WHERE slug='que-es-el-video-con-ia'")).rows[0].id;
  await ap.goto(BASE + `/admin/lecciones/${lid}`);
  const marker = `Objetivo añadido en la prueba ${Date.now()}`;
  const ta = ap.locator("#o"); const orig = await ta.inputValue();
  await ta.fill(orig + "\n" + marker); await ap.click('[data-testid="save-lesson"]'); await ap.waitForSelector("text=Guardado");
  await page.goto(BASE + "/campus/leccion/que-es-el-video-con-ia");
  ok(await page.locator(`text=${marker}`).count() === 1, "el cambio del administrador se ve en el campus del alumno");
  await ta.fill(orig); await ap.click('[data-testid="save-lesson"]'); await ap.waitForSelector("text=Guardado");
  await ap.goto(BASE + "/admin/herramientas");
  ok(await ap.locator("text=Google Flow").count() > 0, "ficha de herramientas editable en administración");
  await ap.screenshot({ path: `${SHOTS}/e2e-admin.png` });
  const sctx = await ctx.newPage(); await sctx.goto(BASE + "/admin");
  ok(sctx.url().includes("/campus"), "el alumno es redirigido fuera de /admin");

  ok(errors.length === 0, "sin errores de JavaScript en el navegador " + (errors[0] || ""));
  await db.query("DELETE FROM users WHERE email LIKE 'e2e%@alumno.test'");
  await db.end(); await browser.close();
  console.log(`\n${n - failed}/${n} comprobaciones correctas`);
  process.exit(failed ? 1 : 0);
})().catch(async (e) => { console.error(e); await db.query("DELETE FROM users WHERE email LIKE 'e2e%@alumno.test'").catch(() => {}); process.exit(1); });
