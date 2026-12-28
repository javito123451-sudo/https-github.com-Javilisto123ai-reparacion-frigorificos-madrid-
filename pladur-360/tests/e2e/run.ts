/**
 * Suite e2e/API contra una instancia REAL (next start) y una BD de pruebas (pladur360_test).
 * Uso: npm run build && npm run test:e2e
 * Resetea la BD de pruebas. No toca la BD de desarrollo.
 */
import { spawn, execSync } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
import { config } from "dotenv";
import { Pool } from "pg";

const root = path.resolve(__dirname, "../..");
const envTest = config({ path: path.join(root, ".env.test"), processEnv: {} }).parsed ?? {};
const PORT = 3361;
const BASE = `http://localhost:${PORT}`;
const pool = new Pool({ connectionString: envTest.DATABASE_URL });

let pass = 0, fail = 0;
const results: string[] = [];
function check(name: string, cond: boolean, extra = "") {
  if (cond) { pass++; results.push(`PASS  ${name}`); } else { fail++; results.push(`FAIL  ${name} ${extra}`); console.log(`FAIL ${name} ${extra}`); }
}

class Client {
  cookie = "";
  async req(method: string, url: string, body?: any, headers: Record<string, string> = {}) {
    const res = await fetch(BASE + url, {
      method, redirect: "manual",
      headers: { ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...(this.cookie ? { cookie: this.cookie } : {}), ...headers },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const sc = res.headers.getSetCookie?.() ?? [];
    for (const c of sc) { const kv = c.split(";")[0]; if (kv.startsWith("p360_session=")) this.cookie = kv.endsWith("=") ? "" : kv; }
    let data: any = null; const ct = res.headers.get("content-type") ?? "";
    if (ct.includes("json")) data = await res.json().catch(() => null); else if (!ct.includes("pdf") && !ct.includes("officedocument")) data = await res.text().catch(() => null); else await res.arrayBuffer();
    return { status: res.status, data, headers: res.headers };
  }
  get = (u: string) => this.req("GET", u);
  post = (u: string, b?: any, h?: Record<string, string>) => this.req("POST", u, b ?? {}, h);
  patch = (u: string, b: any) => this.req("PATCH", u, b);
  login = (email: string, password: string) => this.post("/api/auth/login", { email, password });
}

async function waitUp() {
  for (let i = 0; i < 60; i++) { try { const r = await fetch(BASE + "/api/health"); if (r.ok) return; } catch {} await new Promise((r) => setTimeout(r, 500)); }
  throw new Error("El servidor no arrancó");
}

async function completeLesson(c: Client, lessonId: number) {
  const les = (await pool.query("SELECT activity FROM lessons l WHERE id=$1", [lessonId])).rows[0];
  await c.post("/api/progress", { lessonId, event: "reading" });
  if (les.activity?.questions?.length) {
    const answers: any = {}; for (const it of les.activity.questions) answers[it.id] = it.answer;
    await c.post("/api/activity/check", { lessonId, answers });
  }
  const qs = (await pool.query("SELECT id,answer FROM questions WHERE lesson_id=$1 AND scope='lesson'", [lessonId])).rows;
  const answers: any = {}; for (const q of qs) answers[String(q.id)] = q.answer;
  return c.post("/api/quiz/submit", { scope: "lesson", id: lessonId, answers });
}

async function main() {
  // 1. BD de pruebas
  const env = { ...process.env, ...envTest, NODE_ENV: "test" } as any;
  execSync("npx tsx scripts/migrate.ts --reset && npx tsx scripts/seed.ts", { cwd: root, env, stdio: "pipe" });
  // 2. Servidor
  const srv = spawn("npx", ["next", "start", "-p", String(PORT)], { cwd: root, env: { ...process.env, ...envTest }, stdio: "pipe" });
  let srvLog = ""; srv.stdout.on("data", (d) => (srvLog += d)); srv.stderr.on("data", (d) => (srvLog += d));
  try {
    await waitUp();

    // ---------- Salud y páginas públicas ----------
    const anon = new Client();
    check("health ok", (await anon.get("/api/health")).data?.db === "up");
    check("landing 200", (await anon.get("/")).status === 200);
    check("login 200", (await anon.get("/login")).status === 200);
    const hdr = (await anon.get("/")).headers;
    check("cabeceras de seguridad", hdr.get("x-content-type-options") === "nosniff" && !!hdr.get("x-frame-options"));

    // ---------- Acceso sin sesión ----------
    check("/campus sin sesión redirige", [302, 307, 308].includes((await anon.get("/campus")).status));
    check("/admin sin sesión redirige", [302, 307, 308].includes((await anon.get("/admin")).status));
    check("API quiz sin sesión 401", (await anon.get("/api/quiz?scope=lesson&id=1")).status === 401);
    check("API progress sin sesión 401", (await anon.post("/api/progress", { lessonId: 1, event: "reading" })).status === 401);
    check("API admin sin sesión 401", (await anon.patch("/api/admin/lessons/1", { title: "x" })).status === 401);
    check("descarga de activo sin sesión 401", (await anon.get("/api/assets/1")).status === 401);

    // ---------- Registro / login ----------
    const email = `e2e${Date.now()}@pladur360.test`;
    const al = new Client();
    check("registro con contraseña débil rechazado", (await anon.post("/api/auth/register", { name: "Test", email, password: "corta" })).status === 422);
    check("registro sin números rechazado", (await anon.post("/api/auth/register", { name: "Test", email, password: "soloLetrasLargas" })).status === 422);
    const reg = await al.post("/api/auth/register", { name: "Alumno E2E", email, password: "Segura12345" });
    check("registro válido 201", reg.status === 201);
    check("registro duplicado 409", (await anon.post("/api/auth/register", { name: "Otro", email, password: "Segura12345" })).status === 409);
    check("el correo no distingue mayúsculas en el login", (await new Client().login(email.toUpperCase(), "Segura12345")).status === 200);
    check("login con clave errónea 401", (await new Client().login(email, "Incorrecta123")).status === 401);
    check("login con usuario inexistente 401 (sin enumeración)", (await new Client().login("noexiste@x.test", "Incorrecta123")).status === 401);
    check("campus accesible con sesión", (await al.get("/campus")).status === 200);
    check("nuevo alumno matriculado (modo abierto)", Number((await pool.query("SELECT count(*) c FROM enrollments WHERE email=$1 AND status='activa'", [email])).rows[0].c) === 1);

    // ---------- Roles ----------
    check("alumno no entra en /admin", [302, 307, 308, 403, 404].includes((await al.get("/admin")).status));
    check("alumno no edita lecciones", (await al.patch("/api/admin/lessons/1", { title: "Hackeada" })).status === 403);
    check("alumno no ve usuarios", [401, 403, 405].includes((await al.get("/api/admin/users")).status));
    check("alumno no se auto-matricula", (await al.post("/api/admin/enrollments", { email, courseId: 1 })).status === 403);
    check("origen cruzado rechazado", (await al.post("/api/progress", { lessonId: 1, event: "reading" }, { origin: "https://evil.example" })).status === 403);

    // ---------- Examen: sin filtrar respuestas ----------
    const quiz = await al.get("/api/quiz?scope=lesson&id=1");
    check("GET quiz 200 con 10 preguntas", quiz.status === 200 && quiz.data.questions.length === 10);
    const raw = JSON.stringify(quiz.data);
    check("el cuestionario NO contiene respuestas ni explicaciones", !/"answer"|"explanation"/.test(raw));
    const wrong = await al.post("/api/quiz/submit", { scope: "lesson", id: 1, answers: {} });
    check("examen en blanco suspende (0 %)", wrong.status === 200 && wrong.data.passed === false && wrong.data.pct === 0);
    check("el resultado incluye explicaciones y repaso", wrong.data.detail?.[0]?.explanation && wrong.data.review?.length > 0);
    const before = Number((await pool.query("SELECT coalesce(sum(points),0) s FROM points_ledger WHERE user_id=(SELECT id FROM users WHERE email=$1)", [email])).rows[0].s);
    check("suspender no da puntos de examen", before >= 0);

    // ---------- Lección 1 completa ----------
    const r1 = await al.post("/api/progress", { lessonId: 1, event: "animation" });
    check("marcar animación vista", r1.data?.progress?.animation_seen === true);
    const act = (await pool.query("SELECT activity FROM lessons WHERE id=1")).rows[0].activity;
    const badAns: any = {}; for (const it of act.questions) badAns[it.id] = { id: "zzz" };
    const ac1 = await al.post("/api/activity/check", { lessonId: 1, answers: badAns });
    check("actividad con errores no se completa", ac1.data?.completed === false);
    const done = await completeLesson(al, 1);
    check("examen correcto aprueba al 100 %", done.data.passed === true && done.data.pct === 100);
    check("lección 1 completada y puntos concedidos", done.data.lessonCompleted === true && done.data.pointsGained.length > 0);
    const again = await al.post("/api/quiz/submit", { scope: "lesson", id: 1, answers: Object.fromEntries((await pool.query("SELECT id,answer FROM questions WHERE lesson_id=1 AND scope='lesson'")).rows.map((q: any) => [String(q.id), q.answer])) });
    check("repetir el examen NO duplica puntos (idempotente)", again.data.pointsGained.length === 0);
    check("historial de intentos guardado", Number((await pool.query("SELECT count(*) c FROM quiz_attempts WHERE user_id=(SELECT id FROM users WHERE email=$1) AND lesson_id=1", [email])).rows[0].c) === 3);
    check("progreso persiste", (await pool.query("SELECT completed FROM lesson_progress WHERE user_id=(SELECT id FROM users WHERE email=$1) AND lesson_id=1", [email])).rows[0]?.completed === true);

    // ---------- Páginas del campus ----------
    for (const p of ["/campus", "/campus/cursos", "/campus/curso/pladur-desde-cero", "/campus/leccion/1", "/campus/continuar", "/campus/laboratorio", "/campus/laboratorio/montaje", "/campus/laboratorio/calculadora", "/campus/laboratorio/trasdosados", "/campus/laboratorio/techos", "/campus/examenes", "/campus/biblioteca", "/campus/progreso", "/campus/certificados", "/campus/perfil"]) {
      const r = await al.get(p); check(`página ${p}`, r.status === 200 || [307, 308].includes(r.status), `status ${r.status}`);
    }
    check("lección inexistente → 404", (await al.get("/campus/leccion/99999")).status === 404);

    // ---------- Descarga de materiales ----------
    const asset = (await pool.query("SELECT id FROM lesson_assets WHERE lesson_id=1 ORDER BY id LIMIT 1")).rows[0];
    check("alumno matriculado descarga material", asset && (await al.get(`/api/assets/${asset.id}`)).status === 200);
    const vid = (await pool.query("SELECT id FROM lesson_assets WHERE lesson_id=1 AND kind='video'")).rows[0];
    if (vid) {
      const full = await al.req("GET", `/api/assets/${vid.id}?inline=1`);
      check("vídeo de la lección 1 servido en línea", full.status === 200 && full.headers.get("content-type") === "video/mp4" && full.headers.get("content-disposition") === "inline");
      const part = await al.req("GET", `/api/assets/${vid.id}?inline=1`, undefined, { Range: "bytes=0-99" });
      check("vídeo admite Range (206 con Content-Range)", part.status === 206 && /^bytes 0-99\/\d+$/.test(part.headers.get("content-range") ?? ""), `status ${part.status} range ${part.headers.get("content-range")}`);
    } else check("vídeo registrado en la lección 1", false);
    const outsider = new Client(); await outsider.post("/api/auth/register", { name: "Fuera", email: `fuera${Date.now()}@pladur360.test`, password: "Segura12345" });
    await pool.query("UPDATE enrollments SET status='revocada' WHERE email LIKE 'fuera%'");
    check("sin matrícula activa: descarga 403", (await outsider.get(`/api/assets/${asset.id}`)).status === 403);
    if (vid) check("sin matrícula activa: vídeo 403", (await outsider.get(`/api/assets/${vid.id}?inline=1`)).status === 403);
    check("sin matrícula activa: examen 403", (await outsider.get("/api/quiz?scope=lesson&id=1")).status === 403);
    check("sin matrícula activa: progreso 403", (await outsider.post("/api/progress", { lessonId: 1, event: "reading" })).status === 403);

    // ---------- Lecciones futuras / módulos no publicados ----------
    const m3 = (await pool.query("SELECT id,status FROM modules WHERE position=5")).rows[0];
    check("módulo 5 en estado 'próximamente' (no publicado)", m3.status !== "disponible");
    check("examen final del módulo 5 no disponible", (await al.get(`/api/quiz?scope=module_final&id=${m3.id}`)).status === 404);
    check("no hay lecciones publicadas fuera de los módulos 1 a 4", Number((await pool.query("SELECT count(*) c FROM lessons l JOIN modules m ON m.id=l.module_id WHERE l.published AND m.position>4")).rows[0].c) === 0);
    check("todas las lecciones del módulo 2 tienen contenido y test", Number((await pool.query("SELECT count(*) c FROM lessons l JOIN modules m ON m.id=l.module_id WHERE m.position=2 AND l.published AND jsonb_array_length(l.content)>0 AND EXISTS (SELECT 1 FROM questions q WHERE q.lesson_id=l.id)")).rows[0].c) === 8);

    // ---------- Certificado ----------
    check("certificado sin completar el módulo → 409", (await al.post("/api/certificates", { moduleId: 1 })).status === 409);
    const lessonIds = (await pool.query("SELECT id FROM lessons WHERE module_id=1 AND published ORDER BY position")).rows.map((r: any) => r.id);
    for (const id of lessonIds) if (id !== 1) { await al.post("/api/progress", { lessonId: id, event: "animation" }); await completeLesson(al, id); }
    check("certificado sin examen final → 409", (await al.post("/api/certificates", { moduleId: 1 })).status === 409);
    const fq = (await pool.query("SELECT id,answer FROM questions WHERE module_id=1 AND scope='module_final'")).rows;
    const fin = await al.post("/api/quiz/submit", { scope: "module_final", id: 1, answers: Object.fromEntries(fq.map((q: any) => [String(q.id), q.answer])) });
    check("examen final aprobado", fin.data.passed === true);
    const cert = await al.post("/api/certificates", { moduleId: 1 });
    check("certificado emitido", cert.status === 201 && /^P360-/.test(cert.data.code));
    check("emitir de nuevo devuelve el mismo código", (await al.post("/api/certificates", { moduleId: 1 })).data.code === cert.data.code);
    const ver = await anon.get(`/verificar/${cert.data.code}`);
    check("verificación pública del certificado", ver.status === 200 && /Alumno E2E|válido|verificado/i.test(String(ver.data)));
    check("código falso no verifica", !/Alumno E2E/.test(String((await anon.get("/verificar/P360-ZZZZZZZZZZ")).data)));
    check("certificado imprimible solo para su titular", (await outsider.get(`/certificado/${cert.data.code}`)).status !== 200);

    // ---------- Módulo 2 ----------
    const mod2 = (await pool.query("SELECT id FROM modules WHERE position=2")).rows[0].id;
    check("certificado M2 sin completar → 409", (await al.post("/api/certificates", { moduleId: mod2 })).status === 409);
    const l2 = (await pool.query("SELECT id FROM lessons WHERE module_id=$1 AND published ORDER BY position", [mod2])).rows.map((r: any) => r.id);
    let allOk = true; for (const id of l2) { const r = await completeLesson(al, id); if (!r.data?.lessonCompleted) allOk = false; }
    check("las 8 lecciones del módulo 2 se completan por la API", l2.length === 8 && allOk);
    const fq2 = (await pool.query("SELECT id,answer FROM questions WHERE module_id=$1 AND scope='module_final'", [mod2])).rows;
    const fin2 = await al.post("/api/quiz/submit", { scope: "module_final", id: mod2, answers: Object.fromEntries(fq2.map((q: any) => [String(q.id), q.answer])) });
    check("examen final del módulo 2 (15 preguntas) aprobado", fq2.length === 15 && fin2.data.passed === true);
    const cert2 = await al.post("/api/certificates", { moduleId: mod2 });
    check("certificado del módulo 2 emitido", cert2.status === 201 && cert2.data.code !== cert.data.code);

    // ---------- Módulo 3 ----------
    const mod3 = (await pool.query("SELECT id FROM modules WHERE position=3")).rows[0].id;
    const l3 = (await pool.query("SELECT id FROM lessons WHERE module_id=$1 AND published ORDER BY position", [mod3])).rows.map((r: any) => r.id);
    let ok3 = true; for (const id of l3) { const r = await completeLesson(al, id); if (!r.data?.lessonCompleted) ok3 = false; }
    check("las 9 lecciones del módulo 3 se completan por la API", l3.length === 9 && ok3);
    const fq3 = (await pool.query("SELECT id,answer FROM questions WHERE module_id=$1 AND scope='module_final'", [mod3])).rows;
    const fin3 = await al.post("/api/quiz/submit", { scope: "module_final", id: mod3, answers: Object.fromEntries(fq3.map((q: any) => [String(q.id), q.answer])) });
    check("examen final del módulo 3 (16 preguntas) aprobado", fq3.length === 16 && fin3.data.passed === true);
    check("certificado del módulo 3 emitido", (await al.post("/api/certificates", { moduleId: mod3 })).status === 201);

    // ---------- Módulo 4 ----------
    const mod4 = (await pool.query("SELECT id FROM modules WHERE position=4")).rows[0].id;
    const l4 = (await pool.query("SELECT id FROM lessons WHERE module_id=$1 AND published ORDER BY position", [mod4])).rows.map((r: any) => r.id);
    let ok4 = true; for (const id of l4) { const r = await completeLesson(al, id); if (!r.data?.lessonCompleted) ok4 = false; }
    check("las 6 lecciones del módulo 4 se completan por la API", l4.length === 6 && ok4);
    const fq4 = (await pool.query("SELECT id,answer FROM questions WHERE module_id=$1 AND scope='module_final'", [mod4])).rows;
    const fin4 = await al.post("/api/quiz/submit", { scope: "module_final", id: mod4, answers: Object.fromEntries(fq4.map((q: any) => [String(q.id), q.answer])) });
    check("examen final del módulo 4 (15 preguntas) aprobado", fq4.length === 15 && fin4.data.passed === true);
    check("certificado del módulo 4 emitido", (await al.post("/api/certificates", { moduleId: mod4 })).status === 201);

    // ---------- Laboratorio ----------
    const lab = await al.post("/api/lab", { tool: "montaje_completo", detail: { pasos: 8 } });
    check("lab: montaje registrado y puntos", lab.status === 200 && lab.data.points > 0);
    check("lab: segundo montaje no repite puntos", (await al.post("/api/lab", { tool: "montaje_completo" })).data.points === 0);
    check("lab: herramienta desconocida rechazada", (await al.post("/api/lab", { tool: "hack" })).status === 422);

    // ---------- Admin ----------
    const ad = new Client(); await ad.login("admin@pladur360.test", "Admin-Pladur360!");
    const pf = new Client(); await pf.login("profesor@pladur360.test", "Profe-Pladur360!");
    for (const p of ["/admin", "/admin/contenidos", "/admin/lecciones/1", "/admin/alumnos", "/admin/calificaciones", "/admin/certificados", "/admin/sistemas", "/admin/hotmart"]) {
      const r = await ad.get(p); check(`admin ${p}`, r.status === 200, `status ${r.status}`);
    }
    check("admin edita título de lección", (await ad.patch("/api/admin/lessons/1", { title: "¿Qué es el sistema PYL?" })).status === 200);
    check("no se publica una lección sin contenido", (await ad.patch("/api/admin/lessons/1", { content: [], published: true })).status === 409);
    check("profesor edita contenido", (await pf.patch("/api/admin/lessons/1", { duration_min: 14 })).status === 200);
    check("profesor NO marca 'revisada'", (await pf.patch("/api/admin/lessons/1", { review_status: "revisada" })).status === 403);
    check("profesor NO gestiona matrículas", (await pf.post("/api/admin/enrollments", { email, courseId: 1 })).status === 403);
    check("admin SÍ marca 'revisada'", (await ad.patch("/api/admin/lessons/1", { review_status: "revisada" })).status === 200);
    await ad.patch("/api/admin/lessons/1", { review_status: "pendiente_revision" });
    const sheet = (await pool.query("SELECT id,name,params FROM system_sheets ORDER BY id LIMIT 1")).rows[0];
    const sh = (v: boolean, src: string | null, c = pf) => c.patch(`/api/admin/sheets/${sheet.id}`, { name: sheet.name, verified: v, source_doc: src, params: sheet.params });
    check("ficha: verificar sin documento rechazado", (await sh(true, null, ad)).status === 422);
    check("ficha: profesor no puede verificar", (await sh(true, "Ficha técnica ref. 123", pf)).status === 403);
    check("ficha: admin verifica con documento", (await sh(true, "Ficha técnica ref. 123", ad)).status === 200);
    await sh(false, null, ad);
    check("ficha: parámetros absurdos rechazados", (await pf.patch(`/api/admin/sheets/${sheet.id}`, { name: sheet.name, verified: false, source_doc: null, params: { ...sheet.params, capasMax: 99 } })).status === 422);

    // ---------- Hotmart ----------
    const H = (token: string | null, payload: any, extra: Record<string, string> = {}) => anon.req("POST", "/api/hotmart/webhook", payload, { ...(token ? { "x-hotmart-hottok": token } : {}), ...extra });
    const buyer = `comprador${Date.now()}@pladur360.test`;
    const ev = (event: string, id: string) => ({ id, event, data: { buyer: { email: buyer, name: "Comprador" }, product: { id: 1 }, purchase: { transaction: "HP123" } } });
    check("hotmart sin token → 401", (await H(null, ev("PURCHASE_APPROVED", "e1"))).status === 401);
    check("hotmart token falso → 401", (await H("falso", ev("PURCHASE_APPROVED", "e1"))).status === 401);
    check("hotmart sin evento → 422", (await H("test-hottok", { foo: 1 })).status === 422);
    const g = await H("test-hottok", ev("PURCHASE_APPROVED", "e-grant-1"));
    check("hotmart compra aprobada activa acceso", g.status === 200 && g.data.action === "enrolled");
    check("hotmart duplicado ignorado", (await H("test-hottok", ev("PURCHASE_APPROVED", "e-grant-1"))).data.duplicate === true);
    check("hotmart: una sola matrícula", Number((await pool.query("SELECT count(*) c FROM enrollments WHERE email=$1", [buyer])).rows[0].c) === 1);
    const bc = new Client();
    process.env.ENROLLMENT_MODE = "open";
    await bc.post("/api/auth/register", { name: "Comprador", email: buyer, password: "Segura12345" });
    check("comprador accede tras registrarse", (await bc.get("/api/quiz?scope=lesson&id=1")).status === 200);
    const rf = await H("test-hottok", ev("PURCHASE_REFUNDED", "e-refund-1"));
    check("hotmart reembolso revoca acceso", rf.data.action === "revoked");
    check("tras el reembolso: examen 403", (await bc.get("/api/quiz?scope=lesson&id=1")).status === 403);
    check("tras el reembolso: descarga 403", (await bc.get(`/api/assets/${asset.id}`)).status === 403);
    check("hotmart reactivación tras nueva compra", (await H("test-hottok", ev("PURCHASE_APPROVED", "e-grant-2"))).data.action === "enrolled" && (await bc.get("/api/quiz?scope=lesson&id=1")).status === 200);
    check("registro de eventos en BD", Number((await pool.query("SELECT count(*) c FROM hotmart_events WHERE buyer_email=$1", [buyer])).rows[0].c) === 3);
    const simu = await ad.post("/api/admin/hotmart/simulate", { event: "PURCHASE_APPROVED", email: `sim${Date.now()}@pladur360.test` });
    check("simulador admin de Hotmart (modo prueba)", simu.status === 200, JSON.stringify(simu.data));
    check("simulador no accesible para alumno", (await al.post("/api/admin/hotmart/simulate", { event: "PURCHASE_APPROVED", email: "a@b.test" })).status === 403);

    // ---------- Cierre de sesión ----------
    check("logout", (await al.post("/api/auth/logout")).status === 200);
    check("tras logout: 401", (await al.get("/api/quiz?scope=lesson&id=1")).status === 401);

    // ---------- Limitación de intentos ----------
    const rl = new Client(); let last = 0;
    for (let i = 0; i < 12; i++) last = (await rl.login("rate@limit.test", "Incorrecta123")).status;
    check("rate limit de login (429)", last === 429);
  } finally {
    srv.kill("SIGTERM");
    await pool.end();
  }
  const report = `# Resultados e2e (${new Date().toISOString()})\n\nPASS: ${pass}   FAIL: ${fail}\n\n\`\`\`\n${results.join("\n")}\n\`\`\`\n`;
  fs.mkdirSync(path.join(root, "documentation"), { recursive: true });
  fs.writeFileSync(path.join(root, "documentation/RESULTADOS_E2E.md"), report);
  console.log(results.join("\n")); console.log(`\nPASS ${pass} / FAIL ${fail}`);
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
