import "server-only";
import { q, one } from "./db";
import { gradeQuiz, toPublicQuestion, attemptsLeft, type StoredQuestion, type Answer } from "@/evaluaciones/engine";
import { XP } from "@/evaluaciones/gamification";
import { awardXp, touchDay, recomputeLesson, evaluateBadges } from "./progress";
import { isEnrolled } from "./content";
import type { SessionUser } from "./auth";
import { isStaff } from "./permissions";

export interface QuizRow { id: number; lesson_id: number | null; course_id: number | null; kind: "activity" | "exam" | "final"; title: string; intro: string; pass_percent: number; max_attempts: number; published: boolean }

export async function quizById(id: number) { return one<QuizRow>("SELECT * FROM quizzes WHERE id=$1", [id]); }

export async function quizCourseId(z: QuizRow): Promise<number | null> {
  if (z.course_id) return z.course_id;
  if (!z.lesson_id) return null;
  return (await one<{ course_id: number }>("SELECT m.course_id FROM lessons l JOIN modules m ON m.id=l.module_id WHERE l.id=$1", [z.lesson_id]))?.course_id ?? null;
}

export async function questionsFor(quizId: number): Promise<StoredQuestion[]> {
  return q<StoredQuestion>("SELECT id,type,prompt,data,solution,explanation,points,review_topic FROM questions WHERE quiz_id=$1 ORDER BY position, id", [quizId]);
}

/** Preguntas SIN solución para el navegador. */
export async function publicQuestions(quizId: number) {
  return (await questionsFor(quizId)).map(toPublicQuestion);
}

export async function canAccessQuiz(user: SessionUser, z: QuizRow) {
  if (isStaff(user.role)) return true;
  if (!z.published) return false;
  const cid = await quizCourseId(z);
  return cid ? isEnrolled(user.id, cid) : false;
}

export async function attemptsUsed(userId: number, quizId: number) {
  return (await one<{ n: number }>("SELECT count(*)::int AS n FROM attempts WHERE user_id=$1 AND quiz_id=$2", [userId, quizId]))?.n ?? 0;
}

export type SubmitOutcome =
  | { ok: false; error: string }
  | { ok: true; preview: boolean; result: ReturnType<typeof gradeQuiz>; attemptId: number | null; attemptsLeft: number | null; xpGained: number; lessonCompleted: boolean; bestPercent: number };

export async function submitAttempt(user: SessionUser, quizId: number, answers: Record<string, Answer>): Promise<SubmitOutcome> {
  const z = await quizById(quizId);
  if (!z) return { ok: false, error: "Cuestionario no encontrado." };
  if (!(await canAccessQuiz(user, z))) return { ok: false, error: "No tienes acceso a este cuestionario." };
  const qs = await questionsFor(quizId);
  if (!qs.length) return { ok: false, error: "Este cuestionario aún no tiene preguntas." };
  const result = gradeQuiz(qs, answers ?? {}, z.pass_percent);
  if (isStaff(user.role)) return { ok: true, preview: true, result, attemptId: null, attemptsLeft: null, xpGained: 0, lessonCompleted: false, bestPercent: result.percent };

  const used = await attemptsUsed(user.id, quizId);
  const left = attemptsLeft(z.max_attempts, used);
  if (left === 0) return { ok: false, error: "Has agotado los intentos disponibles de este cuestionario." };

  const ins = await one<{ id: number }>(
    "INSERT INTO attempts(user_id,quiz_id,answers,score,max_score,percent,passed,details) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id",
    [user.id, quizId, JSON.stringify(answers ?? {}), result.score, result.maxScore, result.percent, result.passed, JSON.stringify({ results: result.results, review: result.review })]);
  await touchDay(user.id);

  let xp = 0;
  const award = async (kind: string, ref: string, amt: number) => { if (await awardXp(user.id, kind, ref, amt)) xp += amt; };
  if (result.passed) {
    if (z.kind === "activity") await award("activity", `activity:${quizId}`, XP.activityPassed);
    else await award("exam", `exam:${quizId}`, XP.examPassed);
    if (z.kind !== "activity" && result.percent === 100) await award("exam-perfect", `exam-perfect:${quizId}`, XP.examPerfectBonus);
  }
  let completed = false;
  if (z.lesson_id) completed = await recomputeLesson(user.id, z.lesson_id); else await evaluateBadges(user.id);
  const best = (await one<{ b: number }>("SELECT max(percent) AS b FROM attempts WHERE user_id=$1 AND quiz_id=$2", [user.id, quizId]))?.b ?? result.percent;
  return { ok: true, preview: false, result, attemptId: ins!.id, attemptsLeft: attemptsLeft(z.max_attempts, used + 1), xpGained: xp, lessonCompleted: completed, bestPercent: best };
}
