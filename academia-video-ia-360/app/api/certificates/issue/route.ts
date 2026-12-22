import { randomBytes } from "node:crypto";
import { api, bad } from "@/lib/api";
import { q1, q } from "@/lib/db";
import { certificateStatus } from "@/lib/progress";

export const POST = api({}, async (_r, user) => {
  const course = await q1("SELECT id FROM courses WHERE status='active' ORDER BY position LIMIT 1");
  if (!course) throw bad("No hay curso activo", 404);
  const st = await certificateStatus(user!.id, course.id);
  if (st.certificate) return { code: st.certificate.code, already: true };
  // Los criterios se comprueban SIEMPRE aquí, en el servidor
  if (!st.eligible) throw bad("Aún no cumples todos los criterios del certificado.", 409);
  const code = "AVIA-" + randomBytes(4).toString("hex").toUpperCase() + "-" + randomBytes(2).toString("hex").toUpperCase();
  const best = Math.max(...st.lessons.map((l) => l.bestScore ?? 0));
  await q("INSERT INTO certificates (user_id, course_id, code, lessons, best_score) VALUES ($1,$2,$3,$4,$5)", [user!.id, course.id, code, JSON.stringify(st.lessons.map((l) => l.title)), best]);
  return { code };
});
