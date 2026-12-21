/**
 * Carga inicial: departamentos, curso "Electricidad desde cero", lección 1 completa y cuentas de demostración.
 *   npm run db:seed            (no pisa datos existentes)
 * Las cuentas de demostración SOLO se crean si SEED_DEMO_ACCOUNTS=true. En producción define ADMIN_EMAIL y ADMIN_PASSWORD
 * para crear el primer administrador real.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { Client } from "pg";
import { loadEnv } from "../lib/env-loader";

loadEnv();
const ROOT = process.cwd();
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const json = (p: string) => JSON.parse(read(p));

export const DEMO_ACCOUNTS = [
  { email: "admin@academia360.test", name: "Admin Demo", role: "admin", password: "Admin360-Demo!2026" },
  { email: "profesor@academia360.test", name: "Profesor Demo", role: "profesor", password: "Profesor360-Demo!2026" },
  { email: "alumno@academia360.test", name: "Alumno Demo", role: "alumno", password: "Alumno360-Demo!2026" },
];

async function main() {
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  const exists = await db.query("SELECT 1 FROM courses WHERE slug='electricidad-desde-cero'");
  if (exists.rowCount) { console.log("El curso ya existe: seed omitido (usa db:reset en desarrollo)."); await db.end(); return; }
  await db.query("BEGIN");
  try {
    // Departamentos
    const deps = json("courses/departamentos.json");
    const depId: Record<string, number> = {};
    for (const [i, d] of deps.entries()) {
      const r = await db.query("INSERT INTO departments(slug,title,summary,topics,status,position) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id", [d.slug, d.title, d.summary, JSON.stringify(d.topics), d.status, i]);
      depId[d.slug] = r.rows[0].id;
    }
    // Curso
    const course = json("courses/electricidad-desde-cero/course.json");
    const cr = await db.query(
      "INSERT INTO courses(department_id,slug,title,summary,level,price_cents,currency,published,hotmart_product_id) VALUES ($1,$2,$3,$4,$5,$6,$7,true,$8) RETURNING id",
      [depId[course.department], course.slug, course.title, course.summary, course.level, course.price_cents, course.currency, process.env.HOTMART_PRODUCT_ID || null]);
    const courseId = cr.rows[0].id;
    let lessonOneId = 0;
    for (const [mi, m] of course.modules.entries()) {
      const mr = await db.query("INSERT INTO modules(course_id,title,summary,position,published) VALUES ($1,$2,$3,$4,true) RETURNING id", [courseId, m.title, m.summary, mi + 1]);
      for (const [li, l] of m.lessons.entries()) {
        if (l.status === "published") {
          const dir = `courses/electricidad-desde-cero/modulo-${String(mi + 1).padStart(2, "0")}/leccion-${String(li + 1).padStart(2, "0")}`;
          const meta = json(`${dir}/leccion.json`);
          const slides = json(`${dir}/slides.json`);
          const r = await db.query(
            "INSERT INTO lessons(module_id,slug,title,position,status,duration_min,objectives,content_md,slides,glossary) VALUES ($1,$2,$3,$4,'published',$5,$6,$7,$8,$9) RETURNING id",
            [mr.rows[0].id, meta.slug, meta.title, li + 1, meta.duration_min, JSON.stringify(meta.objectives), read(`${dir}/apuntes.md`), JSON.stringify(slides), read(`${dir}/glosario.json`)]);
          const lessonId = r.rows[0].id;
          if (!lessonOneId) lessonOneId = lessonId;
          for (const rs of meta.resources) {
            if (!fs.existsSync(path.join(ROOT, rs.file))) throw new Error("Falta el recurso " + rs.file + " (ejecuta npm run assets:build)");
            await db.query("INSERT INTO resources(lesson_id,course_id,title,kind,file_path,mime,library,staff_only) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)",
              [lessonId, courseId, rs.title, rs.kind, rs.file, rs.mime, !rs.staffOnly, !!rs.staffOnly]);
          }
          for (const f of ["actividad", "examen"]) {
            const z = json(`${dir}/${f}.json`);
            const zr = await db.query("INSERT INTO quizzes(lesson_id,kind,title,intro,pass_percent,max_attempts,published) VALUES ($1,$2,$3,$4,$5,$6,true) RETURNING id", [lessonId, z.kind, z.title, z.intro, z.pass_percent, z.max_attempts]);
            for (const [qi, qq] of z.questions.entries())
              await db.query("INSERT INTO questions(quiz_id,position,type,prompt,data,solution,explanation,points,review_topic) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)",
                [zr.rows[0].id, qi + 1, qq.type, qq.prompt, JSON.stringify(qq.data), JSON.stringify(qq.solution), qq.explanation, qq.points, qq.review_topic]);
          }
        } else {
          // Pendiente de producción: solo título, SIN contenido inventado
          await db.query("INSERT INTO lessons(module_id,slug,title,position,status) VALUES ($1,$2,$3,$4,$5)", [mr.rows[0].id, l.slug, l.title, li + 1, "pending"]);
        }
      }
    }

    // Cuentas
    if (process.env.SEED_DEMO_ACCOUNTS === "true") {
      const ids: Record<string, number> = {};
      for (const a of DEMO_ACCOUNTS) {
        const r = await db.query("INSERT INTO users(email,name,password_hash,role,is_demo) VALUES ($1,$2,$3,$4,true) RETURNING id", [a.email, a.name, await bcrypt.hash(a.password, 11), a.role]);
        ids[a.email] = r.rows[0].id;
      }
      await db.query("INSERT INTO enrollments(user_id,course_id,source) VALUES ($1,$2,'demo')", [ids["alumno@academia360.test"], courseId]);
      // Alumnos FICTICIOS con resultados de ejemplo (no tienen contraseña utilizable)
      const exam = (await db.query("SELECT id FROM quizzes WHERE lesson_id=$1 AND kind='exam'", [lessonOneId])).rows[0].id;
      const act = (await db.query("SELECT id FROM quizzes WHERE lesson_id=$1 AND kind='activity'", [lessonOneId])).rows[0].id;
      const fict = [
        { name: "Lucía Demo (ficticia)", email: "demo.lucia@academia360.test", exam: [60, 90], done: true },
        { name: "Marcos Demo (ficticio)", email: "demo.marcos@academia360.test", exam: [50], done: false },
        { name: "Sofía Demo (ficticia)", email: "demo.sofia@academia360.test", exam: [], done: false },
      ];
      for (const f of fict) {
        const u = await db.query("INSERT INTO users(email,name,password_hash,role,is_demo) VALUES ($1,$2,$3,'alumno',true) RETURNING id", [f.email, f.name, await bcrypt.hash(crypto.randomBytes(24).toString("hex"), 8)]);
        const uid = u.rows[0].id;
        await db.query("INSERT INTO enrollments(user_id,course_id,source) VALUES ($1,$2,'demo')", [uid, courseId]);
        await db.query("INSERT INTO lesson_progress(user_id,lesson_id,class_viewed,notes_read,seconds_spent,completed_at) VALUES ($1,$2,true,true,$3,$4)", [uid, lessonOneId, 900 + Math.floor(Math.random() * 600), f.done ? new Date() : null]);
        if (f.done) await db.query("INSERT INTO attempts(user_id,quiz_id,answers,score,max_score,percent,passed,details) VALUES ($1,$2,'{}',16,17,94.12,true,'{\"demo\":true}')", [uid, act]);
        for (const p of f.exam) await db.query("INSERT INTO attempts(user_id,quiz_id,answers,score,max_score,percent,passed,details) VALUES ($1,$2,'{}',$3,10,$4,$5,'{\"demo\":true}')", [uid, exam, p / 10, p, p >= 70]);
        await db.query("INSERT INTO activity_days(user_id,day) VALUES ($1, current_date) ON CONFLICT DO NOTHING", [uid]);
        await db.query("INSERT INTO xp_events(user_id,kind,ref,amount) VALUES ($1,'demo','seed',$2)", [uid, f.done ? 230 : 40]);
      }
    } else if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
      await db.query("INSERT INTO users(email,name,password_hash,role) VALUES ($1,$2,$3,'admin')", [process.env.ADMIN_EMAIL.toLowerCase(), "Administración", await bcrypt.hash(process.env.ADMIN_PASSWORD, 12)]);
    }
    await db.query("COMMIT");
    console.log("Seed completado.", process.env.SEED_DEMO_ACCOUNTS === "true" ? "Cuentas demo creadas." : "");
  } catch (e) {
    await db.query("ROLLBACK"); throw e;
  } finally { await db.end(); }
}
main().catch((e) => { console.error(e); process.exit(1); });
