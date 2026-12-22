import { api, fail, json } from "@/lib/http";
import { hasCourseAccess } from "@/lib/auth";
import { one, query } from "@/lib/db";
import { publicQuestion, type QuestionRow } from "@/lib/grading";

/** GET /api/quiz?scope=lesson|module_final&id=N → preguntas SIN respuestas. */
export const GET = api("auth", async (req, { user }) => {
  const url = new URL(req.url);
  const scope = url.searchParams.get("scope");
  const id = Number(url.searchParams.get("id"));
  if (!["lesson", "module_final"].includes(scope ?? "") || !Number.isInteger(id)) return fail("Parámetros no válidos", 422);
  let courseId: number | null = null;
  if (scope === "lesson") {
    const l = await one<{ course_id: number; published: boolean }>("SELECT m.course_id,l.published FROM lessons l JOIN modules m ON m.id=l.module_id WHERE l.id=$1", [id]);
    if (!l?.published) return fail("No disponible", 404);
    courseId = l.course_id;
  } else {
    const m = await one<{ course_id: number; status: string }>("SELECT course_id,status FROM modules WHERE id=$1", [id]);
    if (!m || m.status !== "disponible") return fail("No disponible", 404);
    courseId = m.course_id;
  }
  if (!(await hasCourseAccess(user!, courseId))) return fail("Sin acceso al curso", 403);
  const rows = await query<QuestionRow>(
    scope === "lesson" ? "SELECT * FROM questions WHERE lesson_id=$1 AND scope='lesson' ORDER BY position" : "SELECT * FROM questions WHERE module_id=$1 AND scope='module_final' ORDER BY position", [id]);
  const attempts = await query(
    scope === "lesson" ? "SELECT id,score_pct,passed,created_at FROM quiz_attempts WHERE user_id=$1 AND lesson_id=$2 AND scope='lesson' ORDER BY created_at DESC LIMIT 20"
      : "SELECT id,score_pct,passed,created_at FROM quiz_attempts WHERE user_id=$1 AND module_id=$2 AND scope='module_final' ORDER BY created_at DESC LIMIT 20", [user!.id, id]);
  return json({ questions: rows.map(publicQuestion), attempts, passPct: 70 });
});
