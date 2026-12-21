import { describe, it, expect } from "vitest";
import { gradeQuestion, gradeQuiz, parseNumber, toPublicQuestion, attemptsLeft, type StoredQuestion } from "../../evaluaciones/engine";
import { validateQuestion } from "../../evaluaciones/schemas";
import { levelFor, currentStreak, earnedBadges, lessonComplete, courseCertificateStatus } from "../../evaluaciones/gamification";
import { verifyHottok, normalizeEvent, actionFor, PayloadError } from "../../lib/hotmart/adapter";
import { can } from "../../lib/permissions";

const q = (o: Partial<StoredQuestion>): StoredQuestion => ({ id: 1, type: "mcq", prompt: "?", data: {}, solution: {}, explanation: "porque", points: 1, review_topic: "tema", ...o });

describe("motor de evaluación", () => {
  it("mcq correcta/incorrecta/en blanco", () => {
    const m = q({ data: { options: ["a", "b", "c"] }, solution: { correct: 1 } });
    expect(gradeQuestion(m, 1).correct).toBe(true);
    expect(gradeQuestion(m, 0).earned).toBe(0);
    expect(gradeQuestion(m, undefined).answered).toBe(false);
  });
  it("verdadero/falso", () => {
    const t = q({ type: "tf", solution: { correct: false } });
    expect(gradeQuestion(t, false).correct).toBe(true);
    expect(gradeQuestion(t, true).correct).toBe(false);
    expect(gradeQuestion(t, "x" as any).answered).toBe(false);
  });
  it("relacionar con puntuación parcial", () => {
    const m = q({ type: "match", data: { left: ["a", "b", "c", "d"], right: ["1", "2", "3", "4"] }, solution: { pairs: [0, 1, 2, 3] }, points: 2 });
    expect(gradeQuestion(m, [0, 1, 2, 3]).earned).toBe(2);
    const part = gradeQuestion(m, [0, 1, 3, 2]);
    expect(part.earned).toBe(1);
    expect(part.correct).toBe(false);
  });
  it("ordenar pasos", () => {
    const o = q({ type: "order", data: { items: ["x", "y", "z"] }, solution: { order: [2, 0, 1] } });
    expect(gradeQuestion(o, [2, 0, 1]).correct).toBe(true);
    expect(gradeQuestion(o, [0, 1, 2]).correct).toBe(false);
    expect(gradeQuestion(o, [2, 0]).answered).toBe(false);
  });
  it("cálculo con tolerancia y coma decimal", () => {
    const c = q({ type: "calc", data: { unit: "A" }, solution: { value: 0.25, tolerancePct: 1 } });
    expect(gradeQuestion(c, "0,25").correct).toBe(true);
    expect(gradeQuestion(c, "0.2501").correct).toBe(true);
    expect(gradeQuestion(c, "0,3").correct).toBe(false);
    expect(gradeQuestion(c, "abc").answered).toBe(false);
    expect(parseNumber("1e-3")).toBe(0.001);
    expect(parseNumber("")).toBeNull();
  });
  it("completar esquema / identificar", () => {
    const f = q({ type: "fill", data: { text: "{0} y {1}", blanks: [{ options: ["a", "b"] }, { options: ["c", "d"] }] }, solution: { answers: [1, 0] } });
    expect(gradeQuestion(f, [1, 0]).correct).toBe(true);
    expect(gradeQuestion(f, [1, 1]).earned).toBe(0.5);
    const i = q({ type: "identify", data: { items: [{ icon: "bulb" }, { icon: "battery" }], options: ["Bombilla", "Batería"] }, solution: { answers: [0, 1] } });
    expect(gradeQuestion(i, [0, 1]).correct).toBe(true);
  });
  it("examen: porcentaje, aprobado y repaso", () => {
    const qs = [
      q({ id: 1, data: { options: ["a", "b"] }, solution: { correct: 0 }, review_topic: "A" }),
      q({ id: 2, data: { options: ["a", "b"] }, solution: { correct: 1 }, review_topic: "B" }),
    ];
    const r = gradeQuiz(qs, { "1": 0, "2": 0 }, 70);
    expect(r.percent).toBe(50);
    expect(r.passed).toBe(false);
    expect(r.review).toEqual(["B"]);
    expect(gradeQuiz(qs, { "1": 0, "2": 1 }, 70).passed).toBe(true);
  });
  it("la versión pública no contiene la solución", () => {
    const pub = toPublicQuestion(q({ data: { options: ["a", "b"] }, solution: { correct: 1 } }));
    expect(JSON.stringify(pub)).not.toContain("correct");
    expect(JSON.stringify(pub)).not.toContain("porque");
  });
  it("intentos", () => { expect(attemptsLeft(3, 1)).toBe(2); expect(attemptsLeft(3, 5)).toBe(0); expect(attemptsLeft(0, 99)).toBeNull(); });
  it("valida definiciones de preguntas incoherentes", () => {
    const base = { prompt: "Pregunta de prueba", explanation: "", points: 1, review_topic: "" };
    expect(validateQuestion({ ...base, type: "mcq", data: { options: ["a", "b"] }, solution: { correct: 5 } })).not.toHaveLength(0);
    expect(validateQuestion({ ...base, type: "mcq", data: { options: ["a", "b"] }, solution: { correct: 1 } })).toHaveLength(0);
    expect(validateQuestion({ ...base, type: "order", data: { items: ["a", "b"] }, solution: { order: [0, 0] } })).not.toHaveLength(0);
    expect(validateQuestion({ ...base, type: "fill", data: { text: "x {0} y", blanks: [{ options: ["a", "b"] }] }, solution: { answers: [0] } })).toHaveLength(0);
  });
});

describe("gamificación y criterios", () => {
  it("niveles", () => { expect(levelFor(0).level).toBe(1); expect(levelFor(260).level).toBe(3); expect(levelFor(99999).next).toBeNull(); });
  it("racha", () => {
    expect(currentStreak(["2026-01-01", "2026-01-02", "2026-01-03"], "2026-01-03")).toBe(3);
    expect(currentStreak(["2026-01-01", "2026-01-02"], "2026-01-03")).toBe(2); // ayer cuenta
    expect(currentStreak(["2026-01-01"], "2026-01-05")).toBe(0);
  });
  it("insignias", () => {
    const b = earnedBadges({ streak: 3, classViewedCount: 1, challengesDone: 0, ohmChallengeDone: false, examsPassed: 1, bestExamPercent: 95, lessonsCompleted: 0, activeDays: 3 });
    expect(b).toContain("sobresaliente"); expect(b).toContain("racha-3"); expect(b).not.toContain("laboratorista");
  });
  it("abrir una lección no la completa", () => {
    expect(lessonComplete({ classViewed: true, activityPassed: false, examPassed: false })).toBe(false);
    expect(lessonComplete({ classViewed: true, activityPassed: true, examPassed: true })).toBe(true);
  });
  it("certificado de curso exige todo el temario producido", () => {
    expect(courseCertificateStatus({ lessonsPublished: 1, lessonsPending: 23, lessonsCompleted: 1, finalExamPassed: false, finalExamExists: false }).eligible).toBe(false);
    expect(courseCertificateStatus({ lessonsPublished: 3, lessonsPending: 0, lessonsCompleted: 3, finalExamPassed: true, finalExamExists: true }).eligible).toBe(true);
  });
});

describe("Hotmart y permisos", () => {
  it("hottok", () => {
    expect(verifyHottok("abc", "abc")).toBe(true);
    expect(verifyHottok("abc", "abd")).toBe(false);
    expect(verifyHottok("abc", "")).toBe(false);
    expect(verifyHottok(null, "abc")).toBe(false);
  });
  it("normaliza evento de compra aprobada", () => {
    const e = normalizeEvent({ id: "evt-1", event: "PURCHASE_APPROVED", data: { product: { id: 123 }, buyer: { email: " Ana@Ejemplo.COM ", name: "Ana" }, purchase: { transaction: "HP1", price: { value: 39, currency_value: "EUR" } } } });
    expect(e).toMatchObject({ eventId: "evt-1", action: "grant", email: "ana@ejemplo.com", transactionId: "HP1", amountCents: 3900, productId: "123", purchaseStatus: "approved" });
  });
  it("reembolso revoca; retrasada se ignora; evento inválido falla", () => {
    expect(actionFor("PURCHASE_REFUNDED")).toBe("revoke");
    expect(actionFor("PURCHASE_DELAYED")).toBe("ignore");
    expect(() => normalizeEvent({})).toThrow(PayloadError);
  });
  it("permisos por rol", () => {
    expect(can("alumno", "content.manage")).toBe(false);
    expect(can("profesor", "content.manage")).toBe(true);
    expect(can("profesor", "hotmart.manage")).toBe(false);
    expect(can("admin", "certificates.manage")).toBe(true);
  });
});
