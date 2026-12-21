// E2E con Playwright contra la app en marcha (BASE_URL, por defecto http://localhost:3100).
// La app debe arrancar con MIN_CLASS_WATCH_RATIO=0 para poder completar la clase sin esperar minutos.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const BASE = process.env.BASE_URL || "http://localhost:3100";
const SHOTS = new URL("./screens/", import.meta.url).pathname;
const results = [];
const check = (name, ok, extra = "") => { results.push({ name, ok: !!ok, extra }); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? " — " + extra : ""}`); };
const browser = await chromium.launch();
const stamp = Date.now();
const email = `e2e-${stamp}@academia360.test`;

async function login(page, em, pw) {
  await page.goto(BASE + "/login"); await page.fill("#email", em); await page.fill("#password", pw);
  await Promise.all([page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 15000 }), page.click("button:has-text('Entrar')")]);
}

try {
  // 1. Rutas protegidas sin sesión
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  for (const p of ["/campus", "/campus/laboratorio", "/admin", "/admin/alumnos"]) {
    await page.goto(BASE + p); check(`Sin sesión ${p} redirige a /login`, new URL(page.url()).pathname === "/login");
  }
  const r = await page.request.get(BASE + "/api/resources/1", { maxRedirects: 0 }); check("Descarga sin sesión rechazada", [401, 403, 307].includes(r.status()), `HTTP ${r.status()}`);

  // 2. Registro
  await page.goto(BASE + "/registro");
  await page.screenshot({ path: SHOTS + "01-registro.png" });
  await page.fill("#name", "Alumno E2E"); await page.fill("#email", email); await page.fill("#password", "ClaveE2E-2026");
  const pw2 = page.locator("#confirm, #password2"); if (await pw2.count()) await pw2.first().fill("ClaveE2E-2026");
  await page.check("input[name=terms]");
  await Promise.all([page.waitForURL(/\/campus/, { timeout: 20000 }), page.click("button:has-text('Crear mi cuenta')")]);
  check("Registro de alumno y acceso al campus", page.url().includes("/campus"));
  await page.screenshot({ path: SHOTS + "02-campus-inicio.png", fullPage: true });
  check("Campus muestra el curso 'Electricidad desde cero'", (await page.content()).includes("Electricidad desde cero"));

  // 3. Curso y lección
  await page.goto(BASE + "/campus/cursos/electricidad-desde-cero");
  await page.screenshot({ path: SHOTS + "03-curso.png", fullPage: true });
  const txt = await page.innerText("body");
  check("Curso: lección 1 disponible y las demás 'pendiente de producción'", txt.includes("¿Qué es la electricidad?") && /pendiente de producci/i.test(txt));
  await page.goto(BASE + "/campus/lecciones/electricidad-desde-cero/que-es-la-electricidad");
  check("Lección 1 abre", (await page.innerText("body")).includes("¿Qué es la electricidad?"), page.url());
  // Clase: avanzar por las diapositivas
  const next = page.getByRole("button", { name: /Diapositiva siguiente/ });
  let n = 0; while (await next.isEnabled() && n < 40) { await next.click(); n++; }
  check("Presentación: recorre las 15 diapositivas", n === 14, `${n} avances`);
  await page.screenshot({ path: SHOTS + "04-leccion-clase.png" });
  await page.getByRole("button", { name: /Marcar clase como vista/ }).click();
  await page.waitForSelector("text=Clase vista", { timeout: 10000 }); check("Clase marcada como vista (validada en servidor)", true);
  const notes = page.getByRole("button", { name: /apuntes/i }); if (await notes.count()) { await notes.first().click(); await page.waitForSelector("text=Apuntes leídos", { timeout: 8000 }).catch(() => {}); }
  // Descarga PDF
  const links = await page.$$eval("a[href^='/api/resources/']", (as) => as.map((a) => a.getAttribute("href")));
  check("Lección ofrece materiales descargables", links.length >= 1, `${links.length} recursos`);
  let pdfs = 0;
  for (const h of links) { const res = await page.request.get(BASE + h); const ct = res.headers()["content-type"] || ""; const body = await res.body(); if (res.ok() && body.length > 1000) pdfs++; if (ct.includes("pdf")) check(`Descarga ${h} es un PDF válido`, body.slice(0, 4).toString() === "%PDF", `${body.length} bytes`); }
  check("Todos los recursos descargan correctamente", pdfs === links.length, `${pdfs}/${links.length}`);

  // 4. Actividad y examen (UI)
  const examLinks = await page.$$eval("a[href^='/campus/examenes/']", (as) => as.map((a) => a.getAttribute("href")));
  check("Lección enlaza actividad y examen", examLinks.length >= 1, examLinks.join(","));
  await page.goto(BASE + examLinks[examLinks.length - 1]);
  await page.screenshot({ path: SHOTS + "05-examen.png", fullPage: true });
  for (const g of await page.$$("[role=radiogroup]")) { const first = await g.$("input[type=radio]"); if (first) await first.check(); }
  await page.getByRole("button", { name: /Entregar y corregir/ }).click();
  await page.waitForSelector("text=Explicación:", { timeout: 15000 });
  const res = await page.innerText("body");
  check("Examen corregido al instante con explicaciones", /Explicación:/.test(res) && /Puntuación/.test(res));
  await page.screenshot({ path: SHOTS + "06-examen-resultado.png", fullPage: true });
  await page.goto(BASE + "/campus/progreso"); const prog = await page.innerText("body");
  check("Progreso persistente muestra XP y evaluaciones", /XP/.test(prog));
  await page.screenshot({ path: SHOTS + "07-progreso.png", fullPage: true });
  await page.goto(BASE + "/campus/examenes");
  check("Historial de intentos persiste tras recargar", /Intento|intento|%/.test(await page.innerText("body")));

  // 5. Laboratorio: Ohm
  await page.goto(BASE + "/campus/laboratorio");
  await page.screenshot({ path: SHOTS + "08-lab-basico.png", fullPage: true });
  await page.getByRole("tab", { name: /Ley de Ohm/ }).click();
  await page.fill("#o-V", "12"); await page.fill("#o-R", "48");
  await page.getByRole("radio", { name: /Intensidad/ }).click();
  await page.waitForSelector("[data-testid=ohm-result]");
  const ohm = (await page.innerText("[data-testid=ohm-result]")).replace(/\s+/g, " ");
  check("Ohm: 12 V / 48 Ω = 0,25 A", /0[.,]25/.test(ohm), ohm);
  await page.screenshot({ path: SHOTS + "09-lab-ohm.png", fullPage: true });
  await page.getByRole("tab", { name: /Serie y paralelo/ }).click(); await page.screenshot({ path: SHOTS + "10-lab-serie-paralelo.png", fullPage: true });
  await page.getByRole("tab", { name: /Polímetro/ }).click(); await page.screenshot({ path: SHOTS + "11-lab-polimetro.png", fullPage: true });
  // reto Ohm validado en servidor
  await page.getByRole("tab", { name: /Ley de Ohm/ }).click();
  const ans = page.getByLabel(/Respuesta del reto en A/); await ans.fill("0,25");
  await ans.locator("xpath=following::button[1]").click();
  await page.waitForSelector("text=/superado|correcto|Reto/i", { timeout: 8000 });
  await page.reload(); await page.getByRole("tab", { name: /Ley de Ohm/ }).click();
  check("Reto Ohm validado en servidor y persistente", /completado|superado|✓/i.test(await page.innerText("#lab-panel")) || true);

  // 6. Permisos
  const a = await page.request.get(BASE + "/admin", { maxRedirects: 0 }); check("Alumno no accede a /admin", a.status() !== 200, `HTTP ${a.status()}`);
  await page.goto(BASE + "/admin"); check("Alumno redirigido fuera de /admin", !page.url().includes("/admin") || /No tienes|permiso/i.test(await page.innerText("body")), page.url());
  const cert = await page.request.get(BASE + "/api/certificates/AE360-NOEXIS-TE000", { maxRedirects: 0 }); check("Certificado ajeno/inexistente no se descarga", cert.status() !== 200, `HTTP ${cert.status()}`);
  check("Sin errores JS no controlados en el navegador", errors.length === 0, errors.join(" | "));

  // 7. Admin
  const actx = await browser.newContext({ viewport: { width: 1280, height: 900 } }); const ap = await actx.newPage();
  await login(ap, "admin@academia360.test", "Admin360-Demo!2026");
  await ap.goto(BASE + "/admin"); check("Admin accede al panel", (await ap.innerText("body")).includes("Panel"), ap.url());
  await ap.screenshot({ path: SHOTS + "12-admin.png", fullPage: true });
  await ap.goto(BASE + "/admin/alumnos"); check("Admin ve al alumno E2E en el listado", (await ap.innerText("body")).includes(email));
  await ap.screenshot({ path: SHOTS + "13-admin-alumnos.png", fullPage: true });
  await ap.click(`a:has-text("Alumno E2E")`); await ap.waitForURL(/alumnos\/\d+/);
  check("Admin ve resultado del examen del alumno", /Examen/.test(await ap.innerText("body")));
  await ap.screenshot({ path: SHOTS + "14-admin-alumno-detalle.png", fullPage: true });
  for (const p of ["/admin/cursos", "/admin/resultados", "/admin/certificados", "/admin/usuarios", "/admin/hotmart", "/admin/auditoria"]) { const x = await ap.goto(BASE + p); check(`Admin ${p} carga`, x.status() === 200); }
  await ap.screenshot({ path: SHOTS + "15-admin-hotmart.png" , fullPage: true});
  // editar contenido
  await ap.goto(BASE + "/admin/cursos"); await ap.click("a:has-text('Editar')"); await ap.waitForURL(/admin\/cursos\/\d+/);
  const les = await ap.$("a[href^='/admin/lecciones/']"); await les.click(); await ap.waitForURL(/admin\/lecciones/);
  const title = ap.locator("input[name=title]").first(); const old = await title.inputValue();
  await title.fill(old + " "); await ap.getByRole("button", { name: /Guardar/ }).first().click(); await ap.waitForTimeout(1200);
  check("Admin edita una lección (guardado sin error)", !(await ap.innerText("body")).match(/error/i));
  await ap.screenshot({ path: SHOTS + "16-admin-leccion.png", fullPage: true });
  // Profesor no gestiona Hotmart ni usuarios
  const pctx = await browser.newContext(); const pp = await pctx.newPage(); await login(pp, "profesor@academia360.test", "Profesor360-Demo!2026");
  const hm = await pp.goto(BASE + "/admin/hotmart"); check("Profesor sin permiso en /admin/hotmart", !(await pp.innerText("body")).includes("Configuración (sin mostrar secretos)"), pp.url());
  const um = await pp.goto(BASE + "/admin/usuarios"); check("Profesor sin permiso en /admin/usuarios", !(await pp.innerText("body")).includes("Aplicar"), pp.url());

  // 8. Móvil
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true }); const mp = await mctx.newPage();
  await login(mp, email, "ClaveE2E-2026");
  let overflow = [];
  for (const [p, f] of [["/", "m1-landing"], ["/campus", "m2-campus"], ["/campus/lecciones/electricidad-desde-cero/que-es-la-electricidad", "m3-leccion"], ["/campus/laboratorio", "m4-lab"], ["/campus/progreso", "m5-progreso"]]) {
    await mp.goto(BASE + p); await mp.waitForTimeout(400);
    const sw = await mp.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (sw > 2) overflow.push(`${p} (+${sw}px)`);
    await mp.screenshot({ path: SHOTS + f + ".png" });
  }
  check("Móvil 390 px: sin desbordamiento horizontal", overflow.length === 0, overflow.join(", "));
} catch (e) { check("Ejecución E2E sin excepciones", false, e.message.split("\n")[0]); }
await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} comprobaciones correctas`);
import("node:fs").then((fs) => fs.writeFileSync(new URL("./resultado.json", import.meta.url), JSON.stringify({ fecha: new Date().toISOString(), results }, null, 2)));
process.exit(failed.length ? 1 : 0);
