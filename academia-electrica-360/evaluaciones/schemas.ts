/** Definición y validación de preguntas (usada por el panel de administración y la importación de contenidos). */
import { z } from "zod";

export const QUESTION_TYPES = ["mcq", "tf", "match", "order", "identify", "calc", "fill", "case"] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

export const TYPE_LABEL: Record<QuestionType, string> = {
  mcq: "Opción múltiple", tf: "Verdadero o falso", match: "Relacionar conceptos", order: "Ordenar pasos",
  identify: "Identificar componentes", calc: "Resolver cálculo", fill: "Completar esquema", case: "Caso práctico simulado",
};

const strs = z.array(z.string().min(1)).min(2);

export const mcqData = z.object({ options: strs.max(8) });
export const mcqSol = z.object({ correct: z.number().int().min(0) });
export const tfData = z.object({}).passthrough();
export const tfSol = z.object({ correct: z.boolean() });
export const matchData = z.object({ left: strs, right: strs });
export const matchSol = z.object({ pairs: z.array(z.number().int().min(0)) });
export const identifyData = z.object({ items: z.array(z.object({ icon: z.string().min(1), label: z.string().optional() })).min(2), options: strs });
export const identifySol = z.object({ answers: z.array(z.number().int().min(0)) });
export const orderData = z.object({ items: strs });
export const orderSol = z.object({ order: z.array(z.number().int().min(0)) });
export const calcData = z.object({ unit: z.string().min(1), hint: z.string().optional() });
export const calcSol = z.object({ value: z.number(), tolerancePct: z.number().min(0).max(50).default(1) });
export const fillData = z.object({ text: z.string().min(3), blanks: z.array(z.object({ options: strs })).min(1) });
export const fillSol = z.object({ answers: z.array(z.number().int().min(0)) });
export const caseData = z.object({ scenario: z.string().min(5), options: strs.max(6) });
export const caseSol = z.object({ correct: z.number().int().min(0) });

const SCHEMAS: Record<QuestionType, [z.ZodTypeAny, z.ZodTypeAny]> = {
  mcq: [mcqData, mcqSol], tf: [tfData, tfSol], match: [matchData, matchSol], identify: [identifyData, identifySol],
  order: [orderData, orderSol], calc: [calcData, calcSol], fill: [fillData, fillSol], case: [caseData, caseSol],
};

export const questionInput = z.object({
  type: z.enum(QUESTION_TYPES),
  prompt: z.string().min(3).max(1500),
  data: z.record(z.string(), z.unknown()),
  solution: z.record(z.string(), z.unknown()),
  explanation: z.string().max(3000).default(""),
  points: z.number().positive().max(100).default(1),
  review_topic: z.string().max(200).default(""),
});
export type QuestionInput = z.infer<typeof questionInput>;

/** Valida datos y solución del tipo y su coherencia interna. Devuelve mensajes de error legibles. */
export function validateQuestion(q: QuestionInput): string[] {
  const errs: string[] = [];
  const [d, s] = SCHEMAS[q.type];
  const pd = d.safeParse(q.data);
  const ps = s.safeParse(q.solution);
  if (!pd.success) errs.push("Datos de la pregunta inválidos: " + pd.error.issues.map((i) => i.path.join(".") + " " + i.message).join("; "));
  if (!ps.success) errs.push("Solución inválida: " + ps.error.issues.map((i) => i.path.join(".") + " " + i.message).join("; "));
  if (errs.length) return errs;
  const data = pd.data as any, sol = ps.data as any;
  const inRange = (n: number, len: number) => n >= 0 && n < len;
  if (q.type === "mcq" && !inRange(sol.correct, data.options.length)) errs.push("La respuesta correcta no corresponde a ninguna opción.");
  if (q.type === "case" && !inRange(sol.correct, data.options.length)) errs.push("La respuesta correcta no corresponde a ninguna opción.");
  if (q.type === "match" && (sol.pairs.length !== data.left.length || sol.pairs.some((p: number) => !inRange(p, data.right.length)))) errs.push("Cada elemento de la izquierda necesita una pareja válida.");
  if (q.type === "identify" && (sol.answers.length !== data.items.length || sol.answers.some((p: number) => !inRange(p, data.options.length)))) errs.push("Cada componente necesita un nombre válido.");
  if (q.type === "order" && (sol.order.length !== data.items.length || new Set(sol.order).size !== sol.order.length || sol.order.some((p: number) => !inRange(p, data.items.length)))) errs.push("El orden debe ser una permutación de todos los pasos.");
  if (q.type === "fill") {
    const n = (data.text.match(/\{\d+\}/g) ?? []).length;
    if (n !== data.blanks.length || sol.answers.length !== data.blanks.length) errs.push("El número de huecos {n} del texto debe coincidir con los huecos definidos y sus respuestas.");
    else if (sol.answers.some((a: number, i: number) => !inRange(a, data.blanks[i].options.length))) errs.push("Respuesta de hueco fuera de rango.");
  }
  return errs;
}
