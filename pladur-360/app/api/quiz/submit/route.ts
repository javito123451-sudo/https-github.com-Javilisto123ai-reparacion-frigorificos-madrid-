import { z } from "zod";
import { api, body, fail, json } from "@/lib/http";
import { hasCourseAccess } from "@/lib/auth";
import { one, query } from "@/lib/db";
import { PASS_PCT, gradeQuiz, type QuestionRow } from "@/lib/grading";
import { ensureProgressRow, getLesson, onLessonCompleted, refreshLessonCompletion } from "@/lib/data";
import { POINTS, award, giveBadge } from "@/lib/gamification";
import { TOPIC_LESSON } from "@/courses/curso";

const schema = z.object({ scope: z.enum(["lesson", "module_final"]), id: z.number().int().positive(), answers: z.record(z.string(), z.any()) });

export const POST = api("auth", async (req, { user }) => {
  const d = await body(req, schema);
  let courseId: number, moduleId: number, lessonId: number | null = null, modulePos = 0, lessonTitle = "";
  if (d.scope === "lesson") {
    const l = await getLesson(d.id);
    if (!l?.published) return fail("No disponible", 404);
    courseId = l.course_id; moduleId = l.module_id; lessonId = l.id; modulePos = l.module_position; lessonTitle = l.title;
  } else {
    const m = await one<{ course_id: number; position: number; status: string; title: string }>("SELECT course_id,position,status,title FROM modules WHERE id=$1", [d.id]);
    if (!m || m.status !== "disponible") return fail("No disponible", 404);
    courseId = m.course_id; moduleId = d.id; modulePos = m.position; lessonTitle = m.title;
  }
  if (!(await hasCourseAccess(user!, courseId))) return fail("Sin acceso al curso", 403);
  const qs = await query<QuestionRow>(
    d.scope === "lesson" ? "SELECT * FROM questions WHERE lesson_id=$1 AND scope='lesson' ORDER BY position" : "SELECT * FROM questions WHERE module_id=$1 AND scope='module_final' ORDER BY position", [d.id]);
  if (!qs.length) return fail("Este examen no tiene preguntas", 404);
  const res = gradeQuiz(qs, d.answers);

  // recomendación de repaso: lecciones asociadas a las preguntas falladas
  const failedTopics = [...new Set(res.detail.filter((x) => !x.correct && x.reviewTopic).map((x) => x.reviewTopic as string))];
  let review: Array<{ topic: string; lessonId: number | null; lessonTitle: string | null }> = [];
  for (const t of failedTopics) {
    let lid = lessonId, ltitle = lessonTitle;
    if (d.scope === "module_final") {
      const pos = TOPIC_LESSON[t];
      const row = pos ? await one<{ id: number; title: string }>("SELECT id,title FROM lessons WHERE module_id=$1 AND position=$2", [moduleId, pos]) : null;
      lid = row?.id ?? null; ltitle = row?.title ?? "";
    }
    review.push({ topic: t, lessonId: lid, lessonTitle: ltitle || null });
  }

  const att = await one<{ id: number }>(
    `INSERT INTO quiz_attempts(user_id,lesson_id,module_id,scope,score_pct,correct,total,passed,detail,review) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
    [user!.id, lessonId, moduleId, d.scope, res.pct, res.correct, res.total, res.passed, JSON.stringify(res.detail), JSON.stringify(review)]);

  const newBadges: string[] = [];
  const pointsGained: Array<{ label: string; points: number }> = [];
  const key = `${d.scope}:${d.id}`;
  if (res.passed) {
    const pts = d.scope === "module_final" ? POINTS.examenFinal : POINTS.examenAprobado;
    if (await award(user!.id, `quiz-pass:${key}`, `Examen aprobado: ${lessonTitle}`, pts)) pointsGained.push({ label: `Examen aprobado: ${lessonTitle}`, points: pts });
  }
  if (res.pct >= 100) {
    if (await award(user!.id, `quiz-perfect:${key}`, `Examen perfecto: ${lessonTitle}`, POINTS.examenPerfecto)) pointsGained.push({ label: `Examen perfecto: ${lessonTitle}`, points: POINTS.examenPerfecto });
    if (await giveBadge(user!.id, "examen_perfecto")) newBadges.push("examen_perfecto");
  }
  if (d.scope === "module_final" && res.passed && modulePos === 1 && (await giveBadge(user!.id, "modulo_1"))) newBadges.push("modulo_1");
  let lessonCompleted = false;
  if (lessonId && res.passed) {
    await ensureProgressRow(user!.id, lessonId);
    lessonCompleted = await refreshLessonCompletion(user!.id, lessonId);
    if (lessonCompleted) { await onLessonCompleted(user!.id, lessonId, lessonTitle); }
  }
  const attempts = Number((await one<{ c: string }>(
    d.scope === "lesson" ? "SELECT count(*) c FROM quiz_attempts WHERE user_id=$1 AND lesson_id=$2 AND scope='lesson'" : "SELECT count(*) c FROM quiz_attempts WHERE user_id=$1 AND module_id=$2 AND scope='module_final'", [user!.id, d.id]))?.c ?? 1);
  return json({ ok: true, attemptId: att!.id, attempts, passPct: PASS_PCT, ...res, review, newBadges, pointsGained, lessonCompleted });
});
