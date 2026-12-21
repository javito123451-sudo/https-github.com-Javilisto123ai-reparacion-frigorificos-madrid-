// No es una prueba: prepara (vía vitest, que resuelve alias y server-only) un alumno que cumple criterios de la lección 1.
import { it } from "vitest";
import { q, one } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { submitAttempt, questionsFor } from "@/lib/quiz";
import { markClassViewed } from "@/lib/progress";
it("prepara alumno certificable", async () => {
  const email = process.env.PREP_EMAIL!;
  const u = await one<any>("INSERT INTO users(name,email,password_hash,role,level) VALUES ('Alumna Certificada (prueba)',$1,$2,'alumno','principiante') RETURNING id,name,email,role", [email, await hashPassword("ClaveCert-2026")]);
  const l = await one<any>("SELECT l.id, m.course_id FROM lessons l JOIN modules m ON m.id=l.module_id WHERE l.status='published' ORDER BY l.id LIMIT 1");
  await q("INSERT INTO enrollments(user_id,course_id,status,source) VALUES ($1,$2,'active','test')", [u.id, l.course_id]);
  const ans = async (qid: number) => { const o: any = {}; for (const x of await questionsFor(qid)) { const s: any = x.solution; o[x.id] = ["mcq", "case", "tf"].includes(x.type) ? s.correct : x.type === "match" ? s.pairs : x.type === "identify" ? s.answers : x.type === "order" ? s.order : x.type === "fill" ? s.answers : String(s.value); } return o; };
  await markClassViewed(u.id, l.id);
  for (const kind of ["activity", "exam"]) { const z = await one<any>("SELECT id FROM quizzes WHERE lesson_id=$1 AND kind=$2", [l.id, kind]); const r: any = await submitAttempt(u as any, z.id, await ans(z.id)); console.log("PREP", kind, r.ok ? r.result.percent : r.error); }
});
