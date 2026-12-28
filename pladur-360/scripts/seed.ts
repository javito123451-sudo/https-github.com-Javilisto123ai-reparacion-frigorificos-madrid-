import "./env";
import fs from "node:fs";
import path from "node:path";
import { pool, tx, one } from "../lib/db";
import { hashPassword } from "../lib/auth-hash";
import { COURSE, MODULES } from "../courses/curso";
import { DEMO_SHEETS } from "../lib/sheets";

const root = path.resolve(__dirname, "..");

export async function seed(opts: { users?: boolean } = { users: true }) {
  await tx(async (c) => {
    const course = (await c.query(
      `INSERT INTO courses(slug,title,subtitle,description,price_eur,published) VALUES($1,$2,$3,$4,$5,true)
       ON CONFLICT (slug) DO UPDATE SET title=$2,subtitle=$3,description=$4,price_eur=$5 RETURNING id`,
      [COURSE.slug, COURSE.title, COURSE.subtitle, COURSE.description, COURSE.priceEur]
    )).rows[0];

    for (const [mi, m] of MODULES.entries()) {
      const mod = (await c.query(
        `INSERT INTO modules(course_id,position,slug,title,summary,status) VALUES($1,$2,$3,$4,$5,$6)
         ON CONFLICT (course_id,position) DO UPDATE SET slug=$3,title=$4,summary=$5,status=$6 RETURNING id`,
        [course.id, mi + 1, m.slug, m.title, m.summary, m.status]
      )).rows[0];
      for (const [li, l] of m.lessons.entries()) {
        const published = m.status === "disponible" && !!l.content;
        const lesson = (await c.query(
          `INSERT INTO lessons(module_id,position,slug,title,duration_min,objectives,content,glossary,activity,animation,published,review_status)
           VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'pendiente_revision')
           ON CONFLICT (module_id,position) DO UPDATE SET slug=$3,title=$4,duration_min=$5,objectives=$6,content=$7,glossary=$8,activity=$9,animation=$10,published=$11 RETURNING id`,
          [mod.id, li + 1, l.slug, l.title, l.durationMin ?? null, JSON.stringify(l.objectives ?? []), JSON.stringify(l.content ?? []),
           JSON.stringify(l.glossary ?? []), l.activity ? JSON.stringify(l.activity) : null, l.animation ?? null, published]
        )).rows[0];
        if (l.quiz) {
          await c.query("DELETE FROM questions WHERE lesson_id=$1 AND scope='lesson'", [lesson.id]);
          for (const [qi, q] of l.quiz.entries())
            await c.query(
              `INSERT INTO questions(lesson_id,module_id,scope,position,type,prompt,payload,answer,explanation,review_topic) VALUES($1,$2,'lesson',$3,$4,$5,$6,$7,$8,$9)`,
              [lesson.id, mod.id, qi + 1, q.type, q.prompt, JSON.stringify(q.payload), JSON.stringify(q.answer), q.explanation, q.topic ?? null]
            );
        }
      }
      if (m.finalExam) {
        await c.query("DELETE FROM questions WHERE module_id=$1 AND scope='module_final'", [mod.id]);
        for (const [qi, q] of m.finalExam.entries())
          await c.query(
            `INSERT INTO questions(module_id,scope,position,type,prompt,payload,answer,explanation,review_topic) VALUES($1,'module_final',$2,$3,$4,$5,$6,$7,$8)`,
            [mod.id, qi + 1, q.type, q.prompt, JSON.stringify(q.payload), JSON.stringify(q.answer), q.explanation, q.topic ?? null]
          );
      }
    }

    for (const s of DEMO_SHEETS)
      await c.query(
        `INSERT INTO system_sheets(slug,name,kind,verified,source_doc,params) VALUES($1,$2,$3,false,NULL,$4)
         ON CONFLICT (slug) DO NOTHING`,
        [s.slug, s.name, s.kind, JSON.stringify(s.params)]
      );

    // Materiales descargables de la lección 1 (si ya se han generado)
    const lesson1 = (await c.query(
      "SELECT l.id FROM lessons l JOIN modules m ON m.id=l.module_id WHERE m.position=1 AND l.position=1")).rows[0];
    const assets = [
      { kind: "pdf", title: "Manual PDF — Lección 1: ¿Qué es el sistema PYL?", file: "manuales/M1L1_Manual_Que_es_el_sistema_PYL.pdf", mime: "application/pdf" },
      { kind: "pptx", title: "Presentación PowerPoint — Lección 1", file: "presentaciones/M1L1_Presentacion_Que_es_el_sistema_PYL.pptx", mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation" },
      { kind: "video", title: "Vídeo — Construcción de un tabique PYL (versión con narración de IA; escenas 6 y 12 sin voz)", file: "animaciones/M1L1_Animacion_Que_es_el_sistema_PYL.mp4", mime: "video/mp4" },
    ];
    fs.mkdirSync(path.resolve(root, process.env.STORAGE_DIR ?? "./storage", "uploads"), { recursive: true });
    for (const a of assets) {
      const src = path.join(root, a.file);
      if (!fs.existsSync(src)) { console.warn("Aviso: no existe", a.file, "(ejecuta npm run generate:docs)"); continue; }
      const dest = path.resolve(root, process.env.STORAGE_DIR ?? "./storage", "uploads", path.basename(a.file));
      fs.copyFileSync(src, dest);
      const exists = (await c.query("SELECT 1 FROM lesson_assets WHERE lesson_id=$1 AND filename=$2", [lesson1.id, path.basename(a.file)])).rowCount;
      if (!exists)
        await c.query(
          "INSERT INTO lesson_assets(lesson_id,kind,title,filename,mime,size_bytes,storage_path) VALUES($1,$2,$3,$4,$5,$6,$7)",
          [lesson1.id, a.kind, a.title, path.basename(a.file), a.mime, fs.statSync(dest).size, path.basename(a.file)]
        );
    }

    // Materiales de los módulos 2 a 4 (manual y presentación del módulo, colgados de su primera lección)
    const MOD_ASSETS: Record<number, { slug: string }> = { 2: { slug: "Herramientas_y_materiales" }, 3: { slug: "Construccion_de_tabiques" }, 4: { slug: "Trasdosados" } };
    for (const [pos, { slug }] of Object.entries(MOD_ASSETS)) {
      const first = (await c.query(
        "SELECT l.id FROM lessons l JOIN modules m ON m.id=l.module_id WHERE m.position=$1 AND l.position=1 AND l.published", [Number(pos)])).rows[0];
      if (!first) continue;
      const list = [
        { kind: "pdf", title: `Manual PDF — Módulo ${pos}`, file: `manuales/M${pos}_Manual_${slug}.pdf`, mime: "application/pdf" },
        { kind: "pptx", title: `Presentación PowerPoint — Módulo ${pos}`, file: `presentaciones/M${pos}_Presentacion_${slug}.pptx`, mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation" },
      ];
      for (const a of list) {
        const src = path.join(root, a.file);
        if (!fs.existsSync(src)) { console.warn("Aviso: no existe", a.file); continue; }
        const dest = path.resolve(root, process.env.STORAGE_DIR ?? "./storage", "uploads", path.basename(a.file));
        fs.copyFileSync(src, dest);
        if (!(await c.query("SELECT 1 FROM lesson_assets WHERE lesson_id=$1 AND filename=$2", [first.id, path.basename(a.file)])).rowCount)
          await c.query("INSERT INTO lesson_assets(lesson_id,kind,title,filename,mime,size_bytes,storage_path) VALUES($1,$2,$3,$4,$5,$6,$7)",
            [first.id, a.kind, a.title, path.basename(a.file), a.mime, fs.statSync(dest).size, path.basename(a.file)]);
      }
    }

    if (opts.users) {
      const users = [
        ["admin@pladur360.test", "Administrador PLADUR 360", "administrador", "Admin-Pladur360!"],
        ["profesor@pladur360.test", "Profesor de prueba", "profesor", "Profe-Pladur360!"],
        ["alumno@pladur360.test", "Alumno de prueba", "alumno", "Alumno-Pladur360!"],
      ];
      for (const [email, name, role, pw] of users) {
        const u = (await c.query(
          `INSERT INTO users(email,name,role,password_hash) VALUES($1,$2,$3,$4) ON CONFLICT (email) DO NOTHING RETURNING id`,
          [email, name, role, await hashPassword(pw)])).rows[0];
        if (u && role === "alumno")
          await c.query(`INSERT INTO enrollments(user_id,email,course_id,status,source) VALUES($1,$2,$3,'activa','manual') ON CONFLICT DO NOTHING`, [u.id, email, course.id]);
      }
    }
  });
}

if (require.main === module) {
  seed().then(async () => { console.log("Seed completado."); await pool().end(); }).catch((e) => { console.error(e); process.exit(1); });
}
void one;
