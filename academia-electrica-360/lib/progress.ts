import "server-only";
import crypto from "node:crypto";
import { q, one, tx } from "./db";
import { XP, BADGES, earnedBadges, currentStreak, levelFor, lessonComplete, courseCertificateStatus, badgeByCode } from "@/evaluaciones/gamification";

export const todayStr = () => new Date().toISOString().slice(0, 10);

export async function touchDay(userId: number) {
  await q("INSERT INTO activity_days(user_id, day) VALUES ($1, $2) ON CONFLICT DO NOTHING", [userId, todayStr()]);
}

/** Concede XP una sola vez por (usuario, tipo, referencia). Devuelve true si es nueva. */
export async function awardXp(userId: number, kind: string, ref: string, amount: number): Promise<boolean> {
  const r = await q("INSERT INTO xp_events(user_id, kind, ref, amount) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING RETURNING id", [userId, kind, ref, amount]);
  return r.length > 0;
}

export async function totalXp(userId: number): Promise<number> {
  return (await one<{ s: number }>("SELECT COALESCE(sum(amount),0)::int AS s FROM xp_events WHERE user_id=$1", [userId]))?.s ?? 0;
}

export async function streakOf(userId: number) {
  const days = (await q<{ day: string }>("SELECT day FROM activity_days WHERE user_id=$1 ORDER BY day DESC LIMIT 400", [userId])).map((d) => d.day);
  return { streak: currentStreak(days, todayStr()), activeDays: days.length };
}

export interface LessonState {
  classViewed: boolean; notesRead: boolean; activityPassed: boolean; examPassed: boolean; hasActivity: boolean; hasExam: boolean;
  completedAt: string | null; secondsSpent: number; bestExam: number | null; bestActivity: number | null;
}

export async function lessonState(userId: number, lessonId: number): Promise<LessonState> {
  const p = await one<{ class_viewed: boolean; notes_read: boolean; completed_at: string | null; seconds_spent: number }>(
    "SELECT class_viewed, notes_read, completed_at, seconds_spent FROM lesson_progress WHERE user_id=$1 AND lesson_id=$2", [userId, lessonId]);
  const qs = await q<{ kind: string; id: number; best: number | null; passed: boolean }>(
    `SELECT z.kind, z.id, max(a.percent) AS best, COALESCE(bool_or(a.passed), false) AS passed
     FROM quizzes z LEFT JOIN attempts a ON a.quiz_id=z.id AND a.user_id=$1
     WHERE z.lesson_id=$2 AND z.published GROUP BY z.kind, z.id`, [userId, lessonId]);
  const act = qs.find((x) => x.kind === "activity"), ex = qs.find((x) => x.kind === "exam");
  return {
    classViewed: !!p?.class_viewed, notesRead: !!p?.notes_read, completedAt: p?.completed_at ?? null, secondsSpent: p?.seconds_spent ?? 0,
    hasActivity: !!act, hasExam: !!ex,
    // si la lección no tiene actividad/examen publicados, ese requisito no existe (pero el examen es obligatorio en lecciones publicadas del curso base)
    activityPassed: act ? act.passed : true, examPassed: ex ? ex.passed : false,
    bestExam: ex?.best ?? null, bestActivity: act?.best ?? null,
  };
}

/** Recalcula criterios de la lección EN SERVIDOR y, si se cumplen, la marca completada (una sola vez). */
export async function recomputeLesson(userId: number, lessonId: number) {
  const st = await lessonState(userId, lessonId);
  const ok = lessonComplete({ classViewed: st.classViewed, activityPassed: st.activityPassed, examPassed: st.examPassed });
  if (ok && !st.completedAt) {
    await q(`INSERT INTO lesson_progress(user_id, lesson_id, completed_at) VALUES ($1,$2, now())
             ON CONFLICT (user_id, lesson_id) DO UPDATE SET completed_at = COALESCE(lesson_progress.completed_at, now())`, [userId, lessonId]);
    await awardXp(userId, "lesson", `lesson:${lessonId}`, XP.lessonCompleted);
  }
  await evaluateBadges(userId);
  return ok;
}

export async function evaluateBadges(userId: number) {
  const { streak, activeDays } = await streakOf(userId);
  const s = await one<any>(
    `SELECT
      (SELECT count(*) FROM lesson_progress WHERE user_id=$1 AND class_viewed)::int AS class_viewed,
      (SELECT count(*) FROM lab_challenges WHERE user_id=$1)::int AS challenges,
      EXISTS(SELECT 1 FROM lab_challenges WHERE user_id=$1 AND challenge='ohm') AS ohm,
      (SELECT count(DISTINCT a.quiz_id) FROM attempts a JOIN quizzes z ON z.id=a.quiz_id WHERE a.user_id=$1 AND a.passed AND z.kind IN ('exam','final'))::int AS exams_passed,
      COALESCE((SELECT max(a.percent) FROM attempts a JOIN quizzes z ON z.id=a.quiz_id WHERE a.user_id=$1 AND z.kind IN ('exam','final')),0) AS best,
      (SELECT count(*) FROM lesson_progress WHERE user_id=$1 AND completed_at IS NOT NULL)::int AS lessons`, [userId]);
  const codes = earnedBadges({ streak, activeDays, classViewedCount: s.class_viewed, challengesDone: s.challenges, ohmChallengeDone: s.ohm, examsPassed: s.exams_passed, bestExamPercent: s.best, lessonsCompleted: s.lessons });
  for (const c of codes) await q("INSERT INTO user_badges(user_id, code) VALUES ($1,$2) ON CONFLICT DO NOTHING", [userId, c]);
}

export async function markClassViewed(userId: number, lessonId: number) {
  await q(`INSERT INTO lesson_progress(user_id, lesson_id, class_viewed) VALUES ($1,$2,true)
           ON CONFLICT (user_id, lesson_id) DO UPDATE SET class_viewed=true, last_seen_at=now()`, [userId, lessonId]);
  await touchDay(userId);
  if (await awardXp(userId, "class", `class:${lessonId}`, XP.classViewed)) { /* nueva */ }
  await recomputeLesson(userId, lessonId);
}
export async function markNotesRead(userId: number, lessonId: number) {
  await q(`INSERT INTO lesson_progress(user_id, lesson_id, notes_read) VALUES ($1,$2,true)
           ON CONFLICT (user_id, lesson_id) DO UPDATE SET notes_read=true, last_seen_at=now()`, [userId, lessonId]);
  await touchDay(userId);
  await awardXp(userId, "notes", `notes:${lessonId}`, XP.notesRead);
  await evaluateBadges(userId);
}
/** Suma tiempo de estudio con tope por llamada para evitar manipulaciones groseras (máx. 60 s por latido). */
export async function addStudyTime(userId: number, lessonId: number, seconds: number) {
  const s = Math.max(0, Math.min(60, Math.floor(seconds)));
  await q(`INSERT INTO lesson_progress(user_id, lesson_id, seconds_spent) VALUES ($1,$2,$3)
           ON CONFLICT (user_id, lesson_id) DO UPDATE SET seconds_spent = lesson_progress.seconds_spent + $3, last_seen_at=now()`, [userId, lessonId, s]);
  await touchDay(userId);
}

// ---------- Panel del alumno ----------
export async function dashboard(userId: number) {
  const xp = await totalXp(userId);
  const { streak } = await streakOf(userId);
  const courses = await q<any>(
    `SELECT c.id, c.slug, c.title, c.summary, c.level,
       (SELECT count(*) FROM lessons l JOIN modules m ON m.id=l.module_id WHERE m.course_id=c.id AND l.status='published')::int AS published,
       (SELECT count(*) FROM lessons l JOIN modules m ON m.id=l.module_id WHERE m.course_id=c.id)::int AS total,
       (SELECT count(*) FROM lesson_progress p JOIN lessons l ON l.id=p.lesson_id JOIN modules m ON m.id=l.module_id
          WHERE m.course_id=c.id AND p.user_id=$1 AND p.completed_at IS NOT NULL AND l.status='published')::int AS completed
     FROM enrollments e JOIN courses c ON c.id=e.course_id WHERE e.user_id=$1 AND e.status='active' ORDER BY c.id`, [userId]);
  const last = await one<any>(
    `SELECT l.title, l.slug, c.slug AS course_slug, p.last_seen_at, p.completed_at FROM lesson_progress p JOIN lessons l ON l.id=p.lesson_id
     JOIN modules m ON m.id=l.module_id JOIN courses c ON c.id=m.course_id WHERE p.user_id=$1 ORDER BY p.last_seen_at DESC LIMIT 1`, [userId]);
  const stats = await one<any>(
    `SELECT COALESCE(sum(seconds_spent),0)::int AS secs FROM lesson_progress WHERE user_id=$1`, [userId]);
  const avg = await one<{ avg: number | null }>(
    `SELECT avg(b) AS avg FROM (SELECT max(a.percent) AS b FROM attempts a JOIN quizzes z ON z.id=a.quiz_id WHERE a.user_id=$1 AND z.kind IN ('exam','final') GROUP BY a.quiz_id) t`, [userId]);
  const badges = (await q<{ code: string; awarded_at: string }>("SELECT code, awarded_at FROM user_badges WHERE user_id=$1 ORDER BY awarded_at DESC", [userId]))
    .map((b) => ({ ...badgeByCode(b.code)!, awarded_at: b.awarded_at })).filter((b) => b.code);
  const history = await q<any>(
    `SELECT a.id, a.percent, a.passed, a.score, a.max_score, a.created_at, z.kind, z.title, z.id AS quiz_id
     FROM attempts a JOIN quizzes z ON z.id=a.quiz_id WHERE a.user_id=$1 ORDER BY a.created_at DESC LIMIT 30`, [userId]);
  const challenges = await q<{ challenge: string }>("SELECT challenge FROM lab_challenges WHERE user_id=$1", [userId]);
  // Próximas actividades: cuestionarios publicados de lecciones publicadas, no aprobados
  const upcoming = await q<any>(
    `SELECT z.id, z.kind, z.title, l.title AS lesson_title, l.slug AS lesson_slug, c.slug AS course_slug
     FROM quizzes z JOIN lessons l ON l.id=z.lesson_id JOIN modules m ON m.id=l.module_id JOIN courses c ON c.id=m.course_id
     JOIN enrollments e ON e.course_id=c.id AND e.user_id=$1 AND e.status='active'
     WHERE z.published AND l.status='published' AND NOT EXISTS (SELECT 1 FROM attempts a WHERE a.user_id=$1 AND a.quiz_id=z.id AND a.passed)
     ORDER BY l.position, z.kind LIMIT 6`, [userId]);
  return { xp, level: levelFor(xp), streak, courses, last, hours: Math.round((stats?.secs ?? 0) / 360) / 10, avg: avg?.avg ?? null, badges, history, challenges: challenges.map((c) => c.challenge), upcoming };
}

// ---------- Certificados ----------
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function newCertCode() {
  const b = crypto.randomBytes(10);
  return "AE360-" + Array.from(b).map((x) => CODE_ALPHABET[x % CODE_ALPHABET.length]).join("").replace(/(.{5})(.{5})/, "$1-$2");
}

export async function courseCertStatus(userId: number, courseId: number) {
  const r = await one<any>(
    `SELECT
      (SELECT count(*) FROM lessons l JOIN modules m ON m.id=l.module_id WHERE m.course_id=$2 AND l.status='published')::int AS published,
      (SELECT count(*) FROM lessons l JOIN modules m ON m.id=l.module_id WHERE m.course_id=$2 AND l.status<>'published')::int AS pending,
      (SELECT count(*) FROM lesson_progress p JOIN lessons l ON l.id=p.lesson_id JOIN modules m ON m.id=l.module_id
         WHERE m.course_id=$2 AND p.user_id=$1 AND p.completed_at IS NOT NULL AND l.status='published')::int AS completed,
      EXISTS(SELECT 1 FROM quizzes z WHERE z.course_id=$2 AND z.kind='final' AND z.published) AS final_exists,
      EXISTS(SELECT 1 FROM attempts a JOIN quizzes z ON z.id=a.quiz_id WHERE a.user_id=$1 AND z.course_id=$2 AND z.kind='final' AND a.passed) AS final_passed`, [userId, courseId]);
  const st = courseCertificateStatus({ lessonsPublished: r.published, lessonsPending: r.pending, lessonsCompleted: r.completed, finalExamPassed: r.final_passed, finalExamExists: r.final_exists });
  return { ...st, published: r.published, pending: r.pending, completed: r.completed, finalExists: r.final_exists, finalPassed: r.final_passed };
}

/** Emite (si procede) el certificado de lección. Solo si la lección está completada según criterios verificados en servidor. */
export async function issueLessonCertificate(userId: number, lessonId: number) {
  const st = await lessonState(userId, lessonId);
  if (!lessonComplete({ classViewed: st.classViewed, activityPassed: st.activityPassed, examPassed: st.examPassed })) return null;
  const l = await one<{ course_id: number }>("SELECT m.course_id FROM lessons l JOIN modules m ON m.id=l.module_id WHERE l.id=$1", [lessonId]);
  if (!l) return null;
  const ex = await one<{ c: string }>("SELECT code AS c FROM certificates WHERE user_id=$1 AND lesson_id=$2 AND scope='lesson' AND revoked_at IS NULL", [userId, lessonId]);
  if (ex) return ex.c;
  const code = newCertCode();
  await q("INSERT INTO certificates(code,user_id,course_id,lesson_id,scope,final_percent) VALUES ($1,$2,$3,$4,'lesson',$5) ON CONFLICT DO NOTHING", [code, userId, l.course_id, lessonId, st.bestExam ?? 0]);
  return code;
}

export async function issueCourseCertificate(userId: number, courseId: number) {
  const st = await courseCertStatus(userId, courseId);
  if (!st.eligible) return null;
  const ex = await one<{ c: string }>("SELECT code AS c FROM certificates WHERE user_id=$1 AND course_id=$2 AND scope='course' AND revoked_at IS NULL", [userId, courseId]);
  if (ex) return ex.c;
  const best = await one<{ p: number }>("SELECT max(a.percent) AS p FROM attempts a JOIN quizzes z ON z.id=a.quiz_id WHERE a.user_id=$1 AND z.course_id=$2 AND z.kind='final'", [userId, courseId]);
  const code = newCertCode();
  await q("INSERT INTO certificates(code,user_id,course_id,scope,final_percent) VALUES ($1,$2,$3,'course',$4)", [code, userId, courseId, best?.p ?? 0]);
  return code;
}
export { BADGES, XP, tx };
