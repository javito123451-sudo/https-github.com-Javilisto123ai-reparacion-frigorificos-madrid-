/**
 * Motor de evaluación: corrección automática, puntuación parcial, explicaciones y recomendaciones de repaso.
 * Funciones puras; la corrección SIEMPRE se ejecuta en el servidor con la solución guardada en la base de datos.
 */
import type { QuestionType } from "./schemas";

export interface StoredQuestion {
  id: number;
  type: QuestionType;
  prompt: string;
  data: any;
  solution: any;
  explanation: string;
  points: number;
  review_topic: string;
}

export type Answer = number | boolean | number[] | string | null | undefined;

export interface QuestionResult {
  questionId: number;
  type: QuestionType;
  earned: number;
  max: number;
  correct: boolean;
  answered: boolean;
  /** Texto legible de lo que contestó el alumno y de la respuesta correcta. */
  given: string;
  expected: string;
  explanation: string;
  reviewTopic: string;
}

export interface GradeResult {
  score: number;
  maxScore: number;
  percent: number;
  passed: boolean;
  results: QuestionResult[];
  review: string[];
}

/** Elimina todo lo que revele la solución antes de enviar la pregunta al navegador. */
export function toPublicQuestion(q: StoredQuestion) {
  const d = q.data;
  return { id: q.id, type: q.type, prompt: q.prompt, points: Number(q.points), data: d };
}

/** Interpreta números escritos por personas: "0,5", " 12.5 ", "1e-3". */
export function parseNumber(raw: unknown): number | null {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;
  if (typeof raw !== "string") return null;
  const s = raw.trim().replace(/\s+/g, "").replace(",", ".");
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

const isIntArray = (a: unknown): a is number[] => Array.isArray(a) && a.every((x) => Number.isInteger(x));

export function gradeQuestion(q: StoredQuestion, answer: Answer): QuestionResult {
  const max = Number(q.points);
  const base = { questionId: q.id, type: q.type, max, explanation: q.explanation, reviewTopic: q.review_topic };
  const blank = (expected: string): QuestionResult => ({ ...base, earned: 0, correct: false, answered: false, given: "Sin responder", expected });
  const sol = q.solution, d = q.data;

  switch (q.type) {
    case "mcq":
    case "case": {
      const expected = d.options[sol.correct];
      if (!Number.isInteger(answer)) return blank(expected);
      const ok = answer === sol.correct;
      return { ...base, earned: ok ? max : 0, correct: ok, answered: true, given: d.options[answer as number] ?? "Opción inválida", expected };
    }
    case "tf": {
      const expected = sol.correct ? "Verdadero" : "Falso";
      if (typeof answer !== "boolean") return blank(expected);
      const ok = answer === sol.correct;
      return { ...base, earned: ok ? max : 0, correct: ok, answered: true, given: answer ? "Verdadero" : "Falso", expected };
    }
    case "match":
    case "identify": {
      const left: string[] = q.type === "match" ? d.left : d.items.map((i: any, n: number) => i.label ?? `Símbolo ${n + 1}`);
      const right: string[] = q.type === "match" ? d.right : d.options;
      const key: number[] = q.type === "match" ? sol.pairs : sol.answers;
      const expected = left.map((l, i) => `${l} → ${right[key[i]]}`).join("; ");
      if (!isIntArray(answer) || answer.length !== key.length || answer.every((a) => a < 0)) return blank(expected);
      const hits = key.filter((k, i) => answer[i] === k).length;
      const earned = Math.round((max * hits / key.length) * 1000) / 1000;
      return { ...base, earned, correct: hits === key.length, answered: true, given: left.map((l, i) => `${l} → ${answer[i] >= 0 && right[answer[i]] ? right[answer[i]] : "—"}`).join("; "), expected };
    }
    case "order": {
      const items: string[] = d.items;
      const expected = sol.order.map((i: number, n: number) => `${n + 1}. ${items[i]}`).join("  ");
      if (!isIntArray(answer) || answer.length !== items.length) return blank(expected);
      const hits = sol.order.filter((k: number, i: number) => answer[i] === k).length;
      const earned = Math.round((max * hits / sol.order.length) * 1000) / 1000;
      return { ...base, earned, correct: hits === sol.order.length, answered: true, given: answer.map((i, n) => `${n + 1}. ${items[i] ?? "—"}`).join("  "), expected };
    }
    case "fill": {
      const blanks: { options: string[] }[] = d.blanks;
      const expected = sol.answers.map((a: number, i: number) => `{${i + 1}} = ${blanks[i].options[a]}`).join("; ");
      if (!isIntArray(answer) || answer.length !== blanks.length || answer.every((a) => a < 0)) return blank(expected);
      const hits = sol.answers.filter((k: number, i: number) => answer[i] === k).length;
      const earned = Math.round((max * hits / sol.answers.length) * 1000) / 1000;
      return { ...base, earned, correct: hits === sol.answers.length, answered: true, given: answer.map((a, i) => `{${i + 1}} = ${blanks[i].options[a] ?? "—"}`).join("; "), expected };
    }
    case "calc": {
      const expected = `${String(sol.value).replace(".", ",")} ${d.unit}`;
      const n = parseNumber(answer);
      if (n === null) return blank(expected);
      const tol = Math.abs(sol.value) * ((sol.tolerancePct ?? 1) / 100);
      const ok = Math.abs(n - sol.value) <= Math.max(tol, 1e-12);
      return { ...base, earned: ok ? max : 0, correct: ok, answered: true, given: `${String(n).replace(".", ",")} ${d.unit}`, expected };
    }
  }
}

export function gradeQuiz(questions: StoredQuestion[], answers: Record<string, Answer>, passPercent: number): GradeResult {
  const results = questions.map((q) => gradeQuestion(q, answers[String(q.id)]));
  const score = Math.round(results.reduce((s, r) => s + r.earned, 0) * 1000) / 1000;
  const maxScore = results.reduce((s, r) => s + r.max, 0);
  const percent = maxScore > 0 ? Math.round((score / maxScore) * 10000) / 100 : 0;
  const review = [...new Set(results.filter((r) => !r.correct && r.reviewTopic).map((r) => r.reviewTopic))];
  return { score, maxScore, percent, passed: percent >= passPercent, results, review };
}

/** ¿Puede el alumno iniciar otro intento? */
export function attemptsLeft(maxAttempts: number, used: number): number | null {
  return maxAttempts === 0 ? null : Math.max(maxAttempts - used, 0);
}
