import { z } from "zod";
import { api, body, fail, json } from "@/lib/http";
import { hasCourseAccess } from "@/lib/auth";
import { one, query } from "@/lib/db";
import { ensureProgressRow, getLesson, onLessonCompleted, refreshLessonCompletion } from "@/lib/data";
import { POINTS, award, giveBadge } from "@/lib/gamification";

const schema = z.object({ lessonId: z.number().int().positive(), event: z.enum(["animation", "reading"]) });

export const POST = api("auth", async (req, { user }) => {
  const d = await body(req, schema);
  const lesson = await getLesson(d.lessonId);
  if (!lesson || !lesson.published) return fail("Lección no disponible", 404);
  if (!(await hasCourseAccess(user!, lesson.course_id))) return fail("Sin acceso al curso", 403);
  await ensureProgressRow(user!.id, lesson.id);
  const col = d.event === "animation" ? "animation_seen" : "reading_done";
  await query(`UPDATE lesson_progress SET ${col}=true WHERE user_id=$1 AND lesson_id=$2`, [user!.id, lesson.id]);
  if (d.event === "animation") { await award(user!.id, `anim:${lesson.id}`, `Animación vista: ${lesson.title}`, POINTS.animacion); await giveBadge(user!.id, "ojo_tecnico"); }
  else await award(user!.id, `read:${lesson.id}`, `Lección leída: ${lesson.title}`, POINTS.lectura);
  const completed = await refreshLessonCompletion(user!.id, lesson.id);
  if (completed) await onLessonCompleted(user!.id, lesson.id, lesson.title);
  const p = await one("SELECT animation_seen,reading_done,activity_done,completed FROM lesson_progress WHERE user_id=$1 AND lesson_id=$2", [user!.id, lesson.id]);
  return json({ ok: true, progress: p });
});

