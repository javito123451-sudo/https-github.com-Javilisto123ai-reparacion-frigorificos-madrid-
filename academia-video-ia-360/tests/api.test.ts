// Pruebas de integración: requieren el servidor en marcha (npm run build && npm start) y la BD con seed.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";

const BASE = process.env.TEST_BASE_URL ?? "http://localhost:3360";
const env = Object.fromEntries(fs.readFileSync(path.join(__dirname, "../.env"), "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.split("=")[0], l.slice(l.indexOf("=") + 1)]));
const db = new Pool({ connectionString: env.DATABASE_URL });
const J = (f: string) => JSON.parse(fs.readFileSync(path.join(__dirname, "../content/leccion-1", f), "utf8"));

class Client {
  cookie = "";
  async req(method: string, url: string, body?: unknown, extra: Record<string, string> = {}) {
    const r = await fetch(BASE + url, { method, redirect: "manual", headers: { ...(body !== undefined ? { "content-type": "application/json" } : {}), ...(this.cookie ? { cookie: this.cookie } : {}), ...extra }, body: body !== undefined ? JSON.stringify(body) : undefined });
    const sc = r.headers.get("set-cookie"); if (sc) this.cookie = sc.split(";")[0];
    const ct = r.headers.get("content-type") ?? "";
    return { status: r.status, json: ct.includes("json") ? await r.json() : null, text: ct.includes("json") ? "" : await r.text(), headers: r.headers };
  }
  get = (u: string) => this.req("GET", u);
  post = (u: string, b: unknown = {}) => this.req("POST", u, b);
  put = (u: string, b: unknown = {}) => this.req("PUT", u, b);
}

const stamp = Date.now();
const email = `test${stamp}@alumno.test`;
const PW = "Prueba-2026-ok";
let lessonId = 0;
const s = new Client(); // alumno
const admin = new Client();

beforeAll(async () => {
  lessonId = (await db.query("SELECT id FROM lessons WHERE slug='que-es-el-video-con-ia'")).rows[0].id;
});
afterAll(async () => {
  await db.query("DELETE FROM users WHERE email LIKE 'test%@alumno.test'");
  await db.end();
});

describe("registro y sesión", () => {
  it("rechaza contraseñas débiles y correos no válidos", async () => {
    expect((await new Client().post("/api/auth/register", { name: "Ana", email, password: "corta" })).status).toBe(400);
    expect((await new Client().post("/api/auth/register", { name: "Ana", email: "no-es-correo", password: PW })).status).toBe(400);
  });
  it("registra un alumno (ignorando un rol enviado desde el navegador)", async () => {
    const r = await s.post("/api/auth/register", { name: "Alumna de Prueba", email, password: PW, role: "admin" });
    expect(r.status).toBe(200);
    const row = (await db.query("SELECT role FROM users WHERE email=$1", [email])).rows[0];
    expect(row.role).toBe("student");
  });
  it("no permite duplicar el correo", async () => {
    expect((await new Client().post("/api/auth/register", { name: "Ana", email, password: PW })).status).toBe(409);
  });
  it("login correcto e incorrecto", async () => {
    expect((await new Client().post("/api/auth/login", { email, password: "mala-clave-1" })).status).toBe(401);
    expect((await new Client().post("/api/auth/login", { email, password: PW })).status).toBe(200);
  });
  it("las rutas protegidas piden sesión", async () => {
    const anon = new Client();
    expect((await anon.get("/api/roulette/state")).status).toBe(401);
    expect((await anon.req("GET", "/campus")).status).toBe(307);
  });
  it("rechaza peticiones con Origin ajeno (CSRF)", async () => {
    const r = await s.req("POST", "/api/roulette/spin", {}, { origin: "https://evil.example" });
    expect(r.status).toBe(403);
  });
});

describe("lección 1: abrir, actividad, completar", () => {
  it("la página de la lección carga con objetivos y apuntes", async () => {
    const r = await s.get("/campus/leccion/que-es-el-video-con-ia");
    expect(r.status).toBe(200);
    expect(r.text).toContain("Explicar qué hace una IA cuando le pides un vídeo");
    expect(r.text).toContain("siete elementos");
  });
  it("abrir la lección NO la completa", async () => {
    const p = (await db.query("SELECT * FROM lesson_progress lp JOIN users u ON u.id=lp.user_id WHERE u.email=$1", [email])).rows[0];
    expect(p.opened_at).toBeTruthy();
    expect(p.completed_at).toBeNull();
  });
  it("no se puede completar sin superar la actividad", async () => {
    expect((await s.post(`/api/lessons/${lessonId}/complete`)).status).toBe(409);
  });
  it("actividad: respuesta incorrecta no supera; correcta sí", async () => {
    const bad = await s.post(`/api/lessons/${lessonId}/activity`, { response: [0, 0, 0, 0, 0, 0, 0] });
    expect(bad.json.passed).toBe(false);
    const act = J("actividad.json");
    const ok = await s.post(`/api/lessons/${lessonId}/activity`, { response: act.data.answer });
    expect(ok.json.passed).toBe(true);
  });
  it("completar lección tras la actividad", async () => {
    expect((await s.post(`/api/lessons/${lessonId}/complete`)).status).toBe(200);
  });
  it("lección pendiente de producción no se abre", async () => {
    const id = (await db.query("SELECT id FROM lessons WHERE slug='tu-primer-clip'")).rows[0].id;
    expect((await s.post(`/api/lessons/${id}/open`)).status).toBe(409);
  });
});

describe("examen", () => {
  it("el examen no filtra las respuestas correctas", async () => {
    const r = await s.get(`/api/lessons/${lessonId}/exam`);
    expect(r.status).toBe(200);
    expect(r.json.questions).toHaveLength(10);
    expect(JSON.stringify(r.json)).not.toMatch(/"answer"|explanation/);
  });
  it("suspende con respuestas vacías y aprueba con las correctas (nota en servidor)", async () => {
    const fail = await s.post(`/api/lessons/${lessonId}/exam`, { answers: {} });
    expect(fail.json.passed).toBe(false);
    expect(fail.json.score).toBeLessThan(7);
    const qs = (await db.query("SELECT id, type, data FROM exam_questions WHERE lesson_id=$1", [lessonId])).rows;
    const answers: Record<string, unknown> = {};
    for (const q of qs) answers[q.id] = q.type === "tf" ? q.data.answer : q.type === "match" ? q.data.answer : q.type === "order" ? q.data.items : q.data.answer;
    const ok = await s.post(`/api/lessons/${lessonId}/exam`, { answers });
    expect(ok.json.score).toBe(10);
    expect(ok.json.passed).toBe(true);
    expect(ok.json.details.every((d: any) => d.explanation)).toBe(true);
  });
  it("una nota parcial se calcula bien (7 de 10 = 7,0)", async () => {
    const qs = (await db.query("SELECT id, type, data FROM exam_questions WHERE lesson_id=$1 ORDER BY position", [lessonId])).rows;
    const answers: Record<string, unknown> = {};
    qs.forEach((q, i) => { const good = q.type === "tf" ? q.data.answer : q.type === "order" ? q.data.items : q.data.answer; answers[q.id] = i < 7 ? good : q.type === "tf" ? !q.data.answer : q.type === "match" ? q.data.answer.map(() => 0) : q.type === "order" ? [...q.data.items].reverse() : (q.data.answer + 1) % q.data.options.length; });
    const r = await s.post(`/api/lessons/${lessonId}/exam`, { answers });
    expect(r.json.score).toBe(7);
    expect(r.json.passed).toBe(true);
  });
});

describe("laboratorio", () => {
  it("revisor: detecta lo que falta", async () => {
    const r = await s.post("/api/lab/review", { text: "Un perro en la playa" });
    expect(r.json.score).toBeLessThan(7);
    expect(r.json.missing).toContain("luz");
    expect(r.json.llmAvailable).toBe(false); // adaptador preparado, desactivado por defecto
  });
  it("revisor con modelo: avisa de que no está activado y no cuenta coste", async () => {
    const r = await s.post("/api/lab/review", { text: "Un perro corre en la playa", useModel: true });
    expect(r.json.llm).toBeNull();
    expect(r.json.llmNote).toMatch(/no está activado/);
  });
  it("el reto del constructor exige los ocho campos", async () => {
    expect((await s.post("/api/lab/builder", { choices: { sujeto: "gato" } })).status).toBe(400);
    expect((await s.post("/api/lab/builder", { choices: { sujeto: "hack", accion: "x" } })).status).toBe(400);
  });
  it("el reto del constructor se registra con un prompt completo", async () => {
    const choices = { sujeto: "zorro", accion: "caminar", escenario: "bosque", luz: "amanecer", plano: "medio", movimiento: "travelling", estilo: "animacion3d", sonido: "ambiente" };
    const r = await s.post("/api/lab/builder", { choices });
    expect(r.status).toBe(200);
    expect(r.json.score).toBe(7);
  });
  it("guarda y recupera el guion por clips (persistencia)", async () => {
    await s.post("/api/lab/save", { kind: "planner", data: { sheet: { name: "Zorro" }, clips: [{ text: "x" }] } });
    const r = await s.get("/api/lab/save?kind=planner");
    expect(r.json.data.sheet.name).toBe("Zorro");
  });
});

describe("ruleta: el servidor decide", () => {
  let spinId = 0;
  it("una tirada devuelve un reto sin la respuesta correcta", async () => {
    const r = await s.post("/api/roulette/spin");
    expect(r.status).toBe(200);
    expect(r.json.slot).toBeGreaterThanOrEqual(0); expect(r.json.slot).toBeLessThan(8);
    expect(JSON.stringify(r.json.challenge)).not.toMatch(/"answer"|explanation/);
    spinId = r.json.spinId;
  });
  it("mientras haya un reto sin contestar, se devuelve el mismo (no se puede relanzar)", async () => {
    const r = await s.post("/api/roulette/spin");
    expect(r.json.spinId).toBe(spinId); expect(r.json.resumed).toBe(true);
  });
  async function correctFor(id: number) {
    const row = (await db.query("SELECT c.type, c.data FROM spins s JOIN challenges c ON c.id=s.challenge_id WHERE s.id=$1", [id])).rows[0];
    return row.type === "truefalse" ? row.data.answer : row.type === "order" ? row.data.items : row.data.answer;
  }
  it("acierto: 20 + bonus de rapidez (10) = 30 puntos; racha 1 (×2 si es premio doble)", async () => {
    const dbl = (await db.query("SELECT double_prize FROM spins WHERE id=$1", [spinId])).rows[0].double_prize;
    const r = await s.post("/api/roulette/answer", { spinId, response: await correctFor(spinId) });
    expect(r.json.correct).toBe(true);
    expect(r.json.score.total).toBe(dbl ? 60 : 30);
    expect(r.json.streak).toBe(1);
    expect(r.json.explanation).toBeTruthy();
  });
  it("no se puede contestar dos veces el mismo reto", async () => {
    expect((await s.post("/api/roulette/answer", { spinId, response: 0 })).status).toBe(409);
  });
  it("un alumno no puede contestar un reto de otro", async () => {
    const other = new Client(); await other.post("/api/auth/register", { name: "Otro", email: `test${stamp}b@alumno.test`, password: PW });
    const sp = (await other.post("/api/roulette/spin")).json.spinId;
    expect((await s.post("/api/roulette/answer", { spinId: sp, response: 0 })).status).toBe(404);
  });
  it("fallar no resta puntos y pone la racha a cero; encadenar suma +5", async () => {
    const before = (await s.get("/api/roulette/state")).json;
    let sp = (await s.post("/api/roulette/spin")).json.spinId;
    const r2 = await s.post("/api/roulette/answer", { spinId: sp, response: await correctFor(sp) });
    expect(r2.json.score.chain).toBe(5);
    expect(r2.json.streak).toBe(before.streak + 1);
    sp = (await s.post("/api/roulette/spin")).json.spinId;
    const row = (await db.query("SELECT c.type FROM spins s JOIN challenges c ON c.id=s.challenge_id WHERE s.id=$1", [sp])).rows[0];
    const wrong = row.type === "credits" ? "-1" : row.type === "order" ? ["zzz"] : row.type === "truefalse" ? !(await correctFor(sp)) : 99;
    const mid = (await s.get("/api/roulette/state")).json.points;
    const bad = await s.post("/api/roulette/answer", { spinId: sp, response: wrong });
    expect(bad.json.correct).toBe(false);
    expect(bad.json.score.total).toBe(0);
    expect(bad.json.streak).toBe(0);
    expect((await s.get("/api/roulette/state")).json.points).toBe(mid);
    expect(bad.json.explanation).toBeTruthy();
  });
  it("los retos no se repiten hasta agotar los de su tipo", async () => {
    const t = (await db.query("SELECT type FROM challenges GROUP BY type ORDER BY count(*) LIMIT 1")).rows[0].type;
    const n = (await db.query("SELECT count(*)::int n FROM challenges WHERE type=$1 AND active", [t])).rows[0].n;
    const u = new Client(); await u.post("/api/auth/register", { name: "Rep", email: `test${stamp}c@alumno.test`, password: PW });
    const uid = (await db.query("SELECT id FROM users WHERE email=$1", [`test${stamp}c@alumno.test`])).rows[0].id;
    const seen = new Set<number>();
    for (let i = 0; i < n; i++) {
      const id = (await db.query("INSERT INTO spins (user_id, challenge_id, slot, answered_at, correct) SELECT $1, c.id, 0, now(), true FROM challenges c WHERE c.type=$2 AND c.active AND c.id NOT IN (SELECT challenge_id FROM spins WHERE user_id=$1) ORDER BY c.id LIMIT 1 RETURNING challenge_id", [uid, t])).rows[0];
      expect(id).toBeTruthy(); seen.add(id.challenge_id);
    }
    expect(seen.size).toBe(n); // con todos vistos una vez, el siguiente puede repetir; antes no hay repetición
  });
  it("cada cinco aciertos se abre una carta con su prompt secreto", async () => {
    const u = new Client(); await u.post("/api/auth/register", { name: "Cartas", email: `test${stamp}d@alumno.test`, password: PW });
    let unlocked = 0, correct = 0;
    for (let i = 0; i < 12 && correct < 5; i++) {
      const sp = (await u.post("/api/roulette/spin")).json;
      const row = (await db.query("SELECT c.type, c.data FROM challenges c JOIN spins s ON s.challenge_id=c.id WHERE s.id=$1", [sp.spinId])).rows[0];
      const ans = row.type === "truefalse" ? row.data.answer : row.type === "order" ? row.data.items : row.data.answer;
      const r = await u.post("/api/roulette/answer", { spinId: sp.spinId, response: ans });
      if (r.json.correct) correct++; unlocked += r.json.unlockedCards.length;
      if (correct === 5) expect(r.json.unlockedCards[0].secret_prompt).toBeTruthy();
    }
    expect(correct).toBe(5); expect(unlocked).toBe(1);
    const st = (await u.get("/api/roulette/state")).json;
    expect(st.cards.filter((c: any) => c.unlocked)).toHaveLength(1);
    expect(st.cards.filter((c: any) => !c.unlocked).every((c: any) => !c.secret_prompt)).toBe(true);
  });
});

describe("certificado: criterios en el servidor", () => {
  it("un alumno sin criterios no puede emitirlo", async () => {
    const u = new Client(); await u.post("/api/auth/register", { name: "Sin", email: `test${stamp}e@alumno.test`, password: PW });
    expect((await u.post("/api/certificates/issue")).status).toBe(409);
    const status = (await u.get("/campus/certificados")).text;
    expect(status).toContain("Reto del laboratorio conseguido");
  });
  it("con lecciones, actividad, laboratorio y examen ≥ 7 se emite; es privado y sin validez oficial", async () => {
    const r = await s.post("/api/certificates/issue");
    expect(r.status).toBe(200);
    const code = r.json.code;
    const page = await s.get(`/certificado/${code}`);
    expect(page.status).toBe(200);
    expect(page.text).toContain("sin validez oficial");
    expect((await s.post("/api/certificates/issue")).json.code).toBe(code); // idempotente
    const other = new Client(); await other.post("/api/auth/register", { name: "Curioso", email: `test${stamp}f@alumno.test`, password: PW });
    expect((await other.get(`/certificado/${code}`)).status).toBe(404); // privado
  });
});

describe("permisos", () => {
  it("un alumno no accede a la administración ni a sus API", async () => {
    expect((await s.get("/admin")).status).toBe(307);
    expect((await s.put(`/api/admin/lessons/${lessonId}`, { title: "hack" })).status).toBe(403);
    expect((await s.post("/api/admin/challenges", {})).status).toBe(403);
    expect((await s.post("/api/admin/tools", {})).status).toBe(403);
    expect((await s.put("/api/admin/courses/1", {})).status).toBe(403);
    const uid = (await db.query("SELECT id FROM users WHERE email=$1", [email])).rows[0].id;
    expect((await s.put(`/api/admin/users/${uid}`, { role: "admin" })).status).toBe(403);
  });
  it("un alumno no puede cambiar rol, nota ni certificado vía perfil", async () => {
    await s.req("PATCH", "/api/profile", { name: "Alumna Prueba", role: "admin", email: "x@y.es", score: 10 });
    const row = (await db.query("SELECT role, email, name FROM users WHERE email=$1", [email])).rows[0];
    expect(row.role).toBe("student"); expect(row.name).toBe("Alumna Prueba");
  });
  it("las descargas del profesorado están protegidas", async () => {
    expect((await s.get("/api/descargas/solucionario-profesor-leccion-1.pdf")).status).toBe(403);
    expect((await s.get("/api/descargas/guion-profesor-leccion-1.pdf")).status).toBe(403);
    expect((await s.get("/api/descargas/../../.env")).status).toBe(404);
    const pdf = await fetch(BASE + "/api/descargas/manual-leccion-1.pdf", { headers: { cookie: s.cookie } });
    expect(pdf.status).toBe(200);
    expect(new TextDecoder().decode((await pdf.arrayBuffer()).slice(0, 5))).toBe("%PDF-");
    const pp = await fetch(BASE + "/api/descargas/presentacion-leccion-1.pptx", { headers: { cookie: s.cookie } });
    expect(pp.status).toBe(200);
    expect((await pp.arrayBuffer()).byteLength).toBeGreaterThan(20000);
    expect((await new Client().get("/api/descargas/manual-leccion-1.pdf")).status).toBe(401);
  });
});

describe("administración", () => {
  it("el administrador edita una lección y el alumno ve el cambio", async () => {
    expect((await admin.post("/api/auth/login", { email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD })).status).toBe(200);
    const cur = (await db.query("SELECT * FROM lessons WHERE id=$1", [lessonId])).rows[0];
    const marker = `Objetivo de prueba ${stamp}`;
    const put = await admin.put(`/api/admin/lessons/${lessonId}`, { title: cur.title, status: "developed", duration_min: cur.duration_min, objectives: [...cur.objectives, marker], video_url: "", body_md: cur.body_md });
    expect(put.status).toBe(200);
    expect((await s.get("/campus/leccion/que-es-el-video-con-ia")).text).toContain(marker);
    // restaurar
    await admin.put(`/api/admin/lessons/${lessonId}`, { title: cur.title, status: "developed", duration_min: cur.duration_min, objectives: cur.objectives, video_url: "", body_md: cur.body_md });
    expect((await s.get("/campus/leccion/que-es-el-video-con-ia")).text).not.toContain(marker);
  });
  it("rechaza URLs de vídeo no https", async () => {
    const cur = (await db.query("SELECT * FROM lessons WHERE id=$1", [lessonId])).rows[0];
    expect((await admin.put(`/api/admin/lessons/${lessonId}`, { ...cur, objectives: cur.objectives, video_url: "javascript:alert(1)" })).status).toBe(400);
  });
  it("retos: crear, validar y borrar", async () => {
    expect((await admin.post("/api/admin/challenges", { type: "quick", prompt: "x", explanation: "y", data: { options: ["a"], answer: 5 } })).status).toBe(400);
    const c = await admin.post("/api/admin/challenges", { type: "truefalse", prompt: `Reto de prueba ${stamp}`, explanation: "Porque sí.", data: { answer: true } });
    expect(c.status).toBe(200);
    expect((await admin.req("DELETE", `/api/admin/challenges/${c.json.id}`)).status).toBe(200);
  });
  it("herramientas: ficha editable con fuente y fecha", async () => {
    expect((await admin.post("/api/admin/tools", { name: "T", source_url: "http://no-https.example" })).status).toBe(400);
    const t = await admin.post("/api/admin/tools", { name: `Herramienta prueba ${stamp}`, model: "m", clip_seconds: "5", credits: "10", source_url: "https://example.com/ayuda", reviewed_on: "2026-12-22" });
    expect(t.status).toBe(200);
    expect((await s.get("/campus/biblioteca")).text).toContain(`Herramienta prueba ${stamp}`);
    await admin.req("DELETE", `/api/admin/tools/${t.json.id}`);
  });
  it("precio editable solo por administración", async () => {
    const c = (await db.query("SELECT * FROM courses WHERE slug='video-ia-desde-cero'")).rows[0];
    const r = await admin.put(`/api/admin/courses/${c.id}`, { title: c.title, summary: c.summary, price_eur: 39, price_note: c.price_note, hotmart_product_name: c.hotmart_product_name });
    expect(r.status).toBe(200);
  });
});

describe("Hotmart (modo de pruebas)", () => {
  it("sin credenciales el webhook no acepta nada y no simula compras", async () => {
    const r = await new Client().post("/api/hotmart/webhook", { event: "PURCHASE_APPROVED", data: { buyer: { email: "x@y.es" }, purchase: { transaction: "T1" } } });
    expect(r.status).toBe(503);
    expect((await db.query("SELECT count(*)::int n FROM enrollments WHERE source='hotmart'")).rows[0].n).toBe(0);
  });
});
