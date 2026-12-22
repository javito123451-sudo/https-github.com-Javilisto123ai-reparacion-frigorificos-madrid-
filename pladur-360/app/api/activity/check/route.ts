import { z } from "zod";
import { api, body, fail, json } from "@/lib/http";
import { hasCourseAccess } from "@/lib/auth";
import { query } from "@/lib/db";
import { ensureProgressRow, getLesson, onLessonCompleted, refreshLessonCompletion } from "@/lib/data";
import { gradeActivityItem } from "@/lib/grading";
import { POINTS, award } from "@/lib/gamification";

const schema = z.object({ lessonId: z.number().int().positive(), answers: z.record(z.string(), z.any()) });

export const POST = api("auth", async (req, { user }) => {
  const d = await body(req, schema);
  const lesson = await getLesson(d.lessonId);
  if (!lesson || !lesson.published || !lesson.activity) return fail("Actividad no disponible", 404);
  if (!(await hasCourseAccess(user!, lesson.course_id))) return fail("Sin acceso al curso", 403);
  const items = lesson.activity.questions as Array<{ id: string; type: string; answer: any; explanation: string }>;
  const results = items.map((it) => {
    const g = gradeActivityItem(it, d.answers[it.id]);
    return { id: it.id, correct: g.correct, score: g.score, explanation: it.explanation, expected: g.correct ? undefined : g.expected };
  });
  const all = results.every((r) => r.correct);
  const score = Math.round((results.reduce((s, r) => s + r.score, 0) / results.length) * 100);
  await ensureProgressRow(user!.id, lesson.id);
  if (all) {
    await query("UPDATE lesson_progress SET activity_done=true, activity_score=$3 WHERE user_id=$1 AND lesson_id=$2", [user!.id, lesson.id, score]);
    await award(user!.id, `activity:${lesson.id}`, `Actividad completada: ${lesson.title}`, POINTS.actividad);
    if (await refreshLessonCompletion(user!.id, lesson.id)) await onLessonCompleted(user!.id, lesson.id, lesson.title);
  } else {
    await query("UPDATE lesson_progress SET activity_score=GREATEST(COALESCE(activity_score,0),$3) WHERE user_id=$1 AND lesson_id=$2", [user!.id, lesson.id, score]);
  }
  return json({ ok: true, completed: all, score, results });
});
