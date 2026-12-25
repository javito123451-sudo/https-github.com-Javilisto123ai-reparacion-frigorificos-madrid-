import "./env";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { pool, tx } from "../lib/db";
import { COURSES, CHALLENGES, CARDS, TOOLS } from "../db/seed-data";

const C = path.join(__dirname, "../content/leccion-1");
const read = (f: string) => fs.readFileSync(path.join(C, f), "utf8");

async function main() {
  const demo = process.env.SEED_DEMO === "1";
  await tx(async (c) => {
    // Cursos y lecciones (no pisa lo que el profesorado ya haya editado)
    for (const [ci, co] of COURSES.entries()) {
      const r = await c.query(
        `INSERT INTO courses (slug, position, title, level_label, summary, price_eur, price_note, hotmart_product_name, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (slug) DO NOTHING RETURNING id`,
        [co.slug, ci + 1, co.title, co.level_label, co.summary, co.price_eur, co.price_note, co.hotmart_product_name, co.status]);
      const courseId = r.rows[0]?.id ?? (await c.query("SELECT id FROM courses WHERE slug=$1", [co.slug])).rows[0].id;
      for (const [li, l] of (co.lessons as readonly any[]).entries()) {
        const lesson = Array.isArray(l) ? { slug: l[0], title: l[1], status: "pending" } : l;
        await c.query(
          `INSERT INTO lessons (course_id, slug, position, title, status) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (slug) DO NOTHING`,
          [courseId, lesson.slug, li + 1, lesson.title, lesson.status]);
      }
    }
    // Lección 1: contenido desarrollado (solo si aún no tiene cuerpo)
    const objectives = [
      "Explicar qué hace una IA cuando le pides un vídeo",
      "Distinguir una idea suelta de un prompt completo",
      "Reconocer los siete elementos: sujeto, acción, escenario, cámara, luz, estilo y sonido",
      "Calcular el coste de un vídeo en créditos",
      "Publicar de forma honesta y respetando los derechos de otros",
    ];
    const act = JSON.parse(read("actividad.json"));
    const l1 = await c.query("SELECT id, body_md FROM lessons WHERE slug='que-es-el-video-con-ia'");
    const lid = l1.rows[0].id;
    if (!l1.rows[0].body_md) {
      await c.query(
        `UPDATE lessons SET body_md=$1, objectives=$2, duration_min='12-15 min', activity=$3 WHERE id=$4`,
        [read("apuntes.md"), JSON.stringify(objectives), JSON.stringify(act), lid]);
    }
    const hasQ = await c.query("SELECT 1 FROM exam_questions WHERE lesson_id=$1 LIMIT 1", [lid]);
    if (!hasQ.rowCount) {
      const exam = JSON.parse(read("examen.json"));
      for (const [i, q] of exam.entries())
        await c.query(`INSERT INTO exam_questions (lesson_id, position, type, prompt, data, explanation) VALUES ($1,$2,$3,$4,$5,$6)`,
          [lid, i + 1, q.type, q.prompt, JSON.stringify(q.data), q.explanation]);
    }
    // Cartas
    for (const k of CARDS)
      await c.query(`INSERT INTO cards (position, title, secret_prompt) VALUES ($1,$2,$3) ON CONFLICT (position) DO NOTHING`, [k.position, k.title, k.secret_prompt]);
    // Retos (solo si la tabla está vacía)
    const n = await c.query("SELECT count(*)::int AS n FROM challenges");
    if (n.rows[0].n === 0)
      for (const ch of CHALLENGES)
        await c.query(`INSERT INTO challenges (type, prompt, data, explanation, is_demo) VALUES ($1,$2,$3,$4,FALSE)`, [ch.type, ch.prompt, JSON.stringify(ch.data), ch.explanation]);
    const nt = await c.query("SELECT count(*)::int AS n FROM tools");
    if (nt.rows[0].n === 0)
      for (const t of TOOLS)
        await c.query(`INSERT INTO tools (name, model, clip_seconds, credits, source_url, reviewed_on, notes) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [t.name, t.model, t.clip_seconds, t.credits, t.source_url, t.reviewed_on, t.notes]);
  });

  // Usuarios
  const mk = async (email: string, name: string, pw: string, role: string, isDemo: boolean) => {
    const hash = await bcrypt.hash(pw, 10);
    await pool().query(
      `INSERT INTO users (email, name, password_hash, role, is_demo) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (email) DO NOTHING`,
      [email.toLowerCase(), name, hash, role, isDemo]);
  };
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) await mk(process.env.ADMIN_EMAIL, "Administración", process.env.ADMIN_PASSWORD, "admin", false);
  else console.warn("AVISO: sin ADMIN_EMAIL/ADMIN_PASSWORD no se crea administrador.");
  if (demo) {
    await mk("profesor@academia-video-ia.test", "Profesor Demo (ficticio)", "Profesor-demo-2026!", "teacher", true);
    await mk("alumno@academia-video-ia.test", "Alumno Demo (ficticio)", "Alumno-demo-2026!", "student", true);
    // el alumno demo tiene acceso en modo de pruebas
    await pool().query(`INSERT INTO enrollments (user_id, course_id, source) SELECT u.id, c.id, 'test_mode' FROM users u, courses c WHERE u.email='alumno@academia-video-ia.test' AND c.slug='video-ia-desde-cero' ON CONFLICT DO NOTHING`);
  }
  console.log("Seed completado. Demo:", demo);
  await pool().end();
}
main().catch((e) => { console.error(e); process.exit(1); });
