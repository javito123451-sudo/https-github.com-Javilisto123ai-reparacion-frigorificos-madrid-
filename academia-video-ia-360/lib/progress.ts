import { q, q1, tx } from "./db";
import { gradeAnswer, matchDetail, publicData, correctText, type QType, type MatchData } from "./grading";
import { bad } from "./api";

export const PASS_SCORE = 7;

export async function getLesson(slugOrId: string | number) {
  const row = typeof slugOrId === "number"
    ? await q1("SELECT l.*, c.slug AS course_slug, c.title AS course_title, c.id AS cid FROM lessons l JOIN courses c ON c.id=l.course_id WHERE l.id=$1", [slugOrId])
    : await q1("SELECT l.*, c.slug AS course_slug, c.title AS course_title, c.id AS cid FROM lessons l JOIN courses c ON c.id=l.course_id WHERE l.slug=$1", [slugOrId]);
  return row;
}

export async function hasAccess(userId: number, role: string, courseId: number) {
  if (role !== "student") return true; // profesorado y administración ven todo
  return !!(await q1("SELECT 1 FROM enrollments WHERE user_id=$1 AND course_id=$2", [userId, courseId]));
}

export async function requireLessonAccess(user: { id: number; role: string }, lessonId: number) {
  const l = await getLesson(lessonId);
  if (!l) throw bad("Lección no encontrada", 404);
  if (l.status !== "developed") throw bad("Esta lección está pendiente de producción", 409);
  if (!(await hasAccess(user.id, user.role, l.cid))) throw bad("No tienes acceso a este curso", 403);
  return l;
}

export async function openLesson(userId: number, lessonId: number) {
  await q(`INSERT INTO lesson_progress (user_id, lesson_id, opened_at) VALUES ($1,$2,now())
           ON CONFLICT (user_id, lesson_id) DO UPDATE SET opened_at = COALESCE(lesson_progress.opened_at, now())`, [userId, lessonId]);
}

export function publicActivity(act: any) {
  return { title: act.title, intro: act.intro, passRule: act.passRule, data: publicData("match", act.data) };
}

export async function submitActivity(userId: number, lesson: any, response: unknown) {
  const act = lesson.activity;
  if (!act) throw bad("Esta lección no tiene actividad", 404);
  const data = act.data as MatchData;
  const detail = matchDetail(data, response);
  const correct = detail.filter(Boolean).length;
  const passed = correct === data.answer.length;
  await tx(async (c) => {
    await c.query("INSERT INTO activity_attempts (user_id, lesson_id, correct, total, passed) VALUES ($1,$2,$3,$4,$5)", [userId, lesson.id, correct, data.answer.length, passed]);
    if (passed)
      await c.query(`INSERT INTO lesson_progress (user_id, lesson_id, activity_passed_at) VALUES ($1,$2,now())
        ON CONFLICT (user_id, lesson_id) DO UPDATE SET activity_passed_at = COALESCE(lesson_progress.activity_passed_at, now())`, [userId, lesson.id]);
  });
  return { passed, correct, total: data.answer.length, detail, explanations: passed ? act.explanations : undefined };
}

export async function completeLesson(userId: number, lessonId: number) {
  const p = await q1("SELECT activity_passed_at FROM lesson_progress WHERE user_id=$1 AND lesson_id=$2", [userId, lessonId]);
  if (!p?.activity_passed_at) throw bad("Para completar la lección primero supera la actividad.", 409);
  await q("UPDATE lesson_progress SET completed_at = COALESCE(completed_at, now()) WHERE user_id=$1 AND lesson_id=$2", [userId, lessonId]);
}

export async function examQuestions(lessonId: number) {
  const rows = await q("SELECT id, position, type, prompt, data FROM exam_questions WHERE lesson_id=$1 ORDER BY position", [lessonId]);
  return rows.map((r) => ({ id: r.id, position: r.position, type: r.type, prompt: r.prompt, data: publicData(r.type as QType, r.data) }));
}

export async function submitExam(userId: number, lessonId: number, answers: Record<string, unknown>) {
  const rows = await q("SELECT id, position, type, prompt, data, explanation FROM exam_questions WHERE lesson_id=$1 ORDER BY position", [lessonId]);
  if (!rows.length) throw bad("Esta lección no tiene examen", 404);
  const details = rows.map((r) => {
    const ok = gradeAnswer(r.type as QType, r.data, answers?.[String(r.id)]);
    return { id: r.id, position: r.position, prompt: r.prompt, type: r.type, ok, correctAnswer: correctText(r.type as QType, r.data), explanation: r.explanation };
  });
  const correct = details.filter((d) => d.ok).length;
  const score = Math.round((correct / rows.length) * 100) / 10; // nota sobre 10 con un decimal
  const passed = score >= PASS_SCORE;
  await q("INSERT INTO exam_attempts (user_id, lesson_id, correct, total, score, passed, details) VALUES ($1,$2,$3,$4,$5,$6,$7)",
    [userId, lessonId, correct, rows.length, score, passed, JSON.stringify(details.map(({ id, ok }) => ({ id, ok })))]);
  return { correct, total: rows.length, score, passed, passScore: PASS_SCORE, details };
}

/** Estado de requisitos del certificado, calculado en el servidor. */
export async function certificateStatus(userId: number, courseId: number) {
  const lessons = await q("SELECT id, title FROM lessons WHERE course_id=$1 AND status='developed' ORDER BY position", [courseId]);
  const out: { lessonId: number; title: string; completed: boolean; activity: boolean; exam: boolean; bestScore: number | null }[] = [];
  for (const l of lessons) {
    const p = await q1("SELECT completed_at, activity_passed_at FROM lesson_progress WHERE user_id=$1 AND lesson_id=$2", [userId, l.id]);
    const e = await q1("SELECT max(score)::float AS best FROM exam_attempts WHERE user_id=$1 AND lesson_id=$2", [userId, l.id]);
    out.push({ lessonId: l.id, title: l.title, completed: !!p?.completed_at, activity: !!p?.activity_passed_at, exam: (e?.best ?? 0) >= PASS_SCORE, bestScore: e?.best ?? null });
  }
  const lab = !!(await q1("SELECT 1 FROM lab_results WHERE user_id=$1 AND kind='builder_complete' LIMIT 1", [userId]));
  const eligible = out.length > 0 && out.every((l) => l.completed && l.activity && l.exam) && lab;
  const cert = await q1("SELECT code, issued_at FROM certificates WHERE user_id=$1 AND course_id=$2", [userId, courseId]);
  return { lessons: out, lab, eligible, certificate: cert };
}
