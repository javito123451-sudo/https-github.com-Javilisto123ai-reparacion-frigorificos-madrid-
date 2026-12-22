import { one, query } from "./db";
import type { SessionUser } from "./auth";

export interface LessonRow {
  id: number; module_id: number; position: number; slug: string; title: string; duration_min: number | null; level: string;
  objectives: string[]; content: any[]; glossary: any[]; activity: any; animation: string | null; published: boolean; review_status: string;
  module_position: number; module_title: string; module_slug: string; course_id: number; course_slug: string; course_title: string;
}

export async function getCourse(slug = "pladur-desde-cero") {
  return one<{ id: number; slug: string; title: string; subtitle: string; description: string; price_eur: string | null }>(
    "SELECT id,slug,title,subtitle,description,price_eur FROM courses WHERE slug=$1 AND published", [slug]);
}

export async function getLesson(id: number): Promise<LessonRow | null> {
  return one<LessonRow>(
    `SELECT l.*, m.position module_position, m.title module_title, m.slug module_slug, m.course_id, c.slug course_slug, c.title course_title
     FROM lessons l JOIN modules m ON m.id=l.module_id JOIN courses c ON c.id=m.course_id WHERE l.id=$1`, [id]);
}

export async function courseTree(courseId: number, userId: number | null) {
  const mods = await query<{ id: number; position: number; slug: string; title: string; summary: string; status: string }>(
    "SELECT id,position,slug,title,summary,status FROM modules WHERE course_id=$1 ORDER BY position", [courseId]);
  const lessons = await query<{ id: number; module_id: number; position: number; slug: string; title: string; duration_min: number | null; published: boolean;
    completed: boolean | null; animation_seen: boolean | null; reading_done: boolean | null; activity_done: boolean | null }>(
    `SELECT l.id,l.module_id,l.position,l.slug,l.title,l.duration_min,l.published,p.completed,p.animation_seen,p.reading_done,p.activity_done
     FROM lessons l JOIN modules m ON m.id=l.module_id LEFT JOIN lesson_progress p ON p.lesson_id=l.id AND p.user_id=$2
     WHERE m.course_id=$1 ORDER BY m.position,l.position`, [courseId, userId]);
  return mods.map((m) => ({ ...m, lessons: lessons.filter((l) => l.module_id === m.id) }));
}

export async function courseProgress(courseId: number, userId: number) {
  const r = await one<{ total: string; done: string }>(
    `SELECT count(*) FILTER (WHERE l.published) total, count(*) FILTER (WHERE l.published AND p.completed) done
     FROM lessons l JOIN modules m ON m.id=l.module_id LEFT JOIN lesson_progress p ON p.lesson_id=l.id AND p.user_id=$2 WHERE m.course_id=$1`, [courseId, userId]);
  const total = Number(r?.total ?? 0), done = Number(r?.done ?? 0);
  return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
}

export async function nextLessonId(lessonId: number): Promise<number | null> {
  const cur = await one<{ module_id: number; position: number; mpos: number; course_id: number }>(
    "SELECT l.module_id,l.position,m.position mpos,m.course_id FROM lessons l JOIN modules m ON m.id=l.module_id WHERE l.id=$1", [lessonId]);
  if (!cur) return null;
  const n = await one<{ id: number }>(
    `SELECT l.id FROM lessons l JOIN modules m ON m.id=l.module_id
     WHERE m.course_id=$1 AND l.published AND (m.position>$2 OR (m.position=$2 AND l.position>$3)) ORDER BY m.position,l.position LIMIT 1`,
    [cur.course_id, cur.mpos, cur.position]);
  return n?.id ?? null;
}

export async function continueLesson(courseId: number, userId: number): Promise<number | null> {
  const r = await one<{ id: number }>(
    `SELECT l.id FROM lessons l JOIN modules m ON m.id=l.module_id LEFT JOIN lesson_progress p ON p.lesson_id=l.id AND p.user_id=$2
     WHERE m.course_id=$1 AND l.published AND COALESCE(p.completed,false)=false ORDER BY m.position,l.position LIMIT 1`, [courseId, userId]);
  return r?.id ?? null;
}

export async function lessonQuizState(lessonId: number, userId: number) {
  const r = await one<{ best: string | null; attempts: string; passed: boolean | null }>(
    `SELECT max(score_pct) best, count(*) attempts, bool_or(passed) passed FROM quiz_attempts WHERE user_id=$1 AND lesson_id=$2 AND scope='lesson'`, [userId, lessonId]);
  return { best: r?.best ? Number(r.best) : null, attempts: Number(r?.attempts ?? 0), passed: !!r?.passed };
}

/** Recalcula si la lección está completada: animación (si la hay) + lectura + actividad + examen aprobado. */
export async function refreshLessonCompletion(userId: number, lessonId: number): Promise<boolean> {
  const l = await one<{ animation: string | null; activity: any }>("SELECT animation,activity FROM lessons WHERE id=$1", [lessonId]);
  const p = await one<{ animation_seen: boolean; reading_done: boolean; activity_done: boolean; completed: boolean }>(
    "SELECT animation_seen,reading_done,activity_done,completed FROM lesson_progress WHERE user_id=$1 AND lesson_id=$2", [userId, lessonId]);
  if (!l || !p) return false;
  const q = await lessonQuizState(lessonId, userId);
  const ok = (!l.animation || p.animation_seen) && p.reading_done && (!l.activity || p.activity_done) && q.passed;
  if (ok && !p.completed)
    await query("UPDATE lesson_progress SET completed=true, completed_at=now() WHERE user_id=$1 AND lesson_id=$2", [userId, lessonId]);
  return ok;
}

export async function ensureProgressRow(userId: number, lessonId: number) {
  await query("INSERT INTO lesson_progress(user_id,lesson_id) VALUES($1,$2) ON CONFLICT DO NOTHING", [userId, lessonId]);
  await query("UPDATE lesson_progress SET last_seen_at=now() WHERE user_id=$1 AND lesson_id=$2", [userId, lessonId]);
}

export async function canAccessLesson(user: SessionUser, courseId: number) {
  const { hasCourseAccess } = await import("./auth");
  return hasCourseAccess(user, courseId);
}

export function stripAnswers(activity: any) {
  if (!activity) return null;
  return { ...activity, questions: activity.questions.map((q: any) => ({ id: q.id, type: q.type, prompt: q.prompt, payload: q.payload })) };
}

export async function onLessonCompleted(userId: number, lessonId: number, title: string) {
  const { award, giveBadge, POINTS } = await import("./gamification");
  if (await award(userId, `lesson:${lessonId}`, `Lección completada: ${title}`, POINTS.leccion)) await giveBadge(userId, "primera_leccion");
}
