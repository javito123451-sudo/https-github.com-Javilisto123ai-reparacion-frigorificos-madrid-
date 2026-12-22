import { describe, it, expect } from "vitest";
import { gradeAnswer, gradeQuiz, publicQuestion, gradeActivityItem, PASS_PCT, type QuestionRow } from "../../lib/grading";

const q = (o: Partial<QuestionRow>): QuestionRow => ({ id: 1, type: "single", prompt: "?", payload: {}, answer: { id: "a" }, explanation: "e", review_topic: "t", points: 1, ...o });

describe("corrección de preguntas", () => {
  it("single / tf", () => {
    expect(gradeAnswer(q({}), { id: "a" }).correct).toBe(true);
    expect(gradeAnswer(q({}), { id: "b" }).correct).toBe(false);
    expect(gradeAnswer(q({}), undefined).correct).toBe(false);
    expect(gradeAnswer(q({ type: "tf", answer: { id: "v" } }), { id: "v" }).correct).toBe(true);
  });
  it("match da crédito parcial", () => {
    const m = q({ type: "match", answer: { pairs: { x: "1", y: "2" } } });
    expect(gradeAnswer(m, { pairs: { x: "1", y: "2" } }).score).toBe(1);
    expect(gradeAnswer(m, { pairs: { x: "1", y: "9" } }).score).toBe(0.5);
    expect(gradeAnswer(m, null).score).toBe(0);
  });
  it("order exige el orden exacto", () => {
    const o = q({ type: "order", answer: { order: ["a", "b", "c"] } });
    expect(gradeAnswer(o, { order: ["a", "b", "c"] }).correct).toBe(true);
    expect(gradeAnswer(o, { order: ["a", "c", "b"] }).correct).toBe(false);
    expect(gradeAnswer(o, { order: ["a", "b"] }).correct).toBe(false);
  });
  it("numeric respeta la tolerancia y rechaza no numéricos", () => {
    const n = q({ type: "numeric", answer: { value: 10, tolerance: 0.5 } });
    expect(gradeAnswer(n, { value: 10.4 }).correct).toBe(true);
    expect(gradeAnswer(n, { value: 11 }).correct).toBe(false);
    expect(gradeAnswer(n, { value: "abc" }).correct).toBe(false);
  });
  it("el test completo calcula porcentaje y aprobado (umbral 70 %)", () => {
    const qs = Array.from({ length: 10 }, (_, i) => q({ id: i + 1 }));
    const ans = (n: number) => Object.fromEntries(qs.map((x, i) => [String(x.id), { id: i < n ? "a" : "z" }]));
    expect(gradeQuiz(qs, ans(10)).passed).toBe(true);
    expect(gradeQuiz(qs, ans(7)).passed).toBe(true);
    expect(gradeQuiz(qs, ans(7)).pct).toBe(70);
    expect(gradeQuiz(qs, ans(6)).passed).toBe(false);
    expect(PASS_PCT).toBe(70);
  });
  it("la versión pública no contiene respuesta ni explicación", () => {
    const p = publicQuestion(q({ answer: { id: "secreto" }, explanation: "solución" })) as any;
    expect(JSON.stringify(p)).not.toMatch(/secreto|solución/);
    expect(p.answer).toBeUndefined();
  });
  it("actividad tipo label", () => {
    const it_ = { type: "label", answer: { map: { p1: "canal", p2: "montante" } } };
    expect(gradeActivityItem(it_, { map: { p1: "canal", p2: "montante" } }).correct).toBe(true);
    expect(gradeActivityItem(it_, { map: { p1: "canal", p2: "canal" } }).score).toBe(0.5);
  });
});
