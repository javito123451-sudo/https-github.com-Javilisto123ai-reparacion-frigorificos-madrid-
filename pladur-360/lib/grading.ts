/** Corrección en servidor de todos los tipos de pregunta. Las respuestas correctas nunca se envían antes de corregir. */
export type QType = "single" | "tf" | "match" | "order" | "numeric" | "identify" | "case";

export interface QuestionRow {
  id: number; type: QType; prompt: string; payload: any; answer: any; explanation: string; review_topic: string | null; points: number;
}

export function publicQuestion(q: QuestionRow) {
  return { id: q.id, type: q.type, prompt: q.prompt, payload: q.payload, points: q.points };
}

export interface GradeOutcome { score: number; correct: boolean; expected: any }

/** score ∈ [0,1]. */
export function gradeAnswer(q: QuestionRow, given: any): GradeOutcome {
  const expected = q.answer;
  try {
    switch (q.type) {
      case "single": case "tf": case "identify": case "case": {
        const ok = typeof given?.id === "string" && given.id === expected.id;
        return { score: ok ? 1 : 0, correct: ok, expected };
      }
      case "match": {
        const pairs: Record<string, string> = given?.pairs ?? {};
        const exp: Record<string, string> = expected.pairs;
        const keys = Object.keys(exp);
        const hit = keys.filter((k) => pairs[k] === exp[k]).length;
        return { score: hit / keys.length, correct: hit === keys.length, expected };
      }
      case "order": {
        const o: string[] = Array.isArray(given?.order) ? given.order : [];
        const exp: string[] = expected.order;
        const ok = o.length === exp.length && o.every((x, i) => x === exp[i]);
        return { score: ok ? 1 : 0, correct: ok, expected };
      }
      case "numeric": {
        const v = Number(given?.value);
        const ok = Number.isFinite(v) && Math.abs(v - expected.value) <= (expected.tolerance ?? 0);
        return { score: ok ? 1 : 0, correct: ok, expected };
      }
    }
  } catch { /* cae al fallo */ }
  return { score: 0, correct: false, expected };
}

export const PASS_PCT = 70;

export function gradeQuiz(questions: QuestionRow[], answers: Record<string, any>) {
  let got = 0, max = 0, correct = 0;
  const detail = questions.map((q) => {
    const g = gradeAnswer(q, answers[String(q.id)]);
    got += g.score * q.points; max += q.points; if (g.correct) correct++;
    return {
      questionId: q.id, type: q.type, prompt: q.prompt, correct: g.correct, score: g.score,
      given: answers[String(q.id)] ?? null, expected: g.expected, explanation: q.explanation, reviewTopic: q.review_topic,
    };
  });
  const pct = max ? Math.round((got / max) * 10000) / 100 : 0;
  return { pct, correct, total: questions.length, passed: pct >= PASS_PCT, detail };
}

/** Corrección de actividades (incluye el tipo 'label': etiquetar hotspots de un esquema). */
export function gradeActivityItem(item: { type: string; answer: any }, given: any): GradeOutcome {
  if (item.type === "label") {
    const map: Record<string, string> = given?.map ?? {};
    const exp: Record<string, string> = item.answer.map;
    const keys = Object.keys(exp);
    const hit = keys.filter((k) => map[k] === exp[k]).length;
    return { score: hit / keys.length, correct: hit === keys.length, expected: item.answer };
  }
  return gradeAnswer({ ...(item as any), points: 1 } as QuestionRow, given);
}
