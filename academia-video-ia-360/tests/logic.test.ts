import { describe, it, expect } from "vitest";
import { calcCredits } from "@/lib/credits";
import { scoreAnswer, rankFor, cardsEarned } from "@/lib/scoring";
import { reviewPrompt } from "@/lib/reviewer";
import { gradeAnswer, publicData, validateData } from "@/lib/grading";
import { buildPrompt, isBuilderComplete, missingFromBuilder } from "@/lib/elements";

describe("calculadora de créditos", () => {
  it("coste = créditos × intentos × clips; vídeos hacia abajo; sobrantes", () => {
    const r = calcCredits({ monthly: 1000, perClip: 20, attempts: 3, clips: 4 });
    expect(r.ok && r.costPerVideo).toBe(240);
    expect(r.ok && r.videos).toBe(4);
    expect(r.ok && r.leftover).toBe(40);
  });
  it("redondea hacia abajo y admite 0 vídeos", () => {
    const r = calcCredits({ monthly: 100, perClip: 50, attempts: 2, clips: 2 });
    expect(r.ok && r.videos).toBe(0);
    expect(r.ok && r.leftover).toBe(100);
  });
  it("rechaza entradas no válidas", () => {
    expect(calcCredits({ monthly: 100, perClip: 0, attempts: 1, clips: 1 }).ok).toBe(false);
    expect(calcCredits({ monthly: -1, perClip: 1, attempts: 1, clips: 1 }).ok).toBe(false);
    expect(calcCredits({ monthly: 1.5, perClip: 1, attempts: 1, clips: 1 }).ok).toBe(false);
    expect(calcCredits({ monthly: NaN, perClip: 1, attempts: 1, clips: 1 }).ok).toBe(false);
  });
});

describe("puntuación de la ruleta", () => {
  it("20 por acierto", () => expect(scoreAnswer({ correct: true, streakBefore: 0, seconds: 30, double: false }).total).toBe(20));
  it("+5 por acierto encadenado, máximo 25", () => {
    expect(scoreAnswer({ correct: true, streakBefore: 1, seconds: 30, double: false }).total).toBe(25);
    expect(scoreAnswer({ correct: true, streakBefore: 4, seconds: 30, double: false }).total).toBe(40);
    expect(scoreAnswer({ correct: true, streakBefore: 9, seconds: 30, double: false }).chain).toBe(25);
  });
  it("+10 si responde en menos de 15 s", () => {
    expect(scoreAnswer({ correct: true, streakBefore: 0, seconds: 14.9, double: false }).total).toBe(30);
    expect(scoreAnswer({ correct: true, streakBefore: 0, seconds: 15, double: false }).total).toBe(20);
  });
  it("premio doble multiplica el total por dos", () => {
    expect(scoreAnswer({ correct: true, streakBefore: 2, seconds: 5, double: true }).total).toBe((20 + 10 + 10) * 2);
  });
  it("fallar no resta y pone la racha a cero", () => {
    const r = scoreAnswer({ correct: false, streakBefore: 7, seconds: 1, double: true });
    expect(r.total).toBe(0); expect(r.streakAfter).toBe(0);
  });
  it("rangos", () => {
    expect(rankFor(0).name).toBe("Becario"); expect(rankFor(149).name).toBe("Becario");
    expect(rankFor(150).name).toBe("Cámara"); expect(rankFor(350).name).toBe("Guionista");
    expect(rankFor(700).name).toBe("Director"); expect(rankFor(1200).name).toBe("Productor");
    expect(rankFor(5000).next).toBeNull();
  });
  it("una carta cada cinco aciertos, máximo seis", () => {
    expect(cardsEarned(4)).toBe(0); expect(cardsEarned(5)).toBe(1); expect(cardsEarned(30)).toBe(6); expect(cardsEarned(99)).toBe(6);
  });
});

describe("revisor de prompts", () => {
  it("una idea suelta no tiene los siete elementos", () => {
    const r = reviewPrompt("un perro en la playa");
    expect(r.score).toBeLessThan(7);
    expect(r.missing).toContain("luz");
    expect(r.missing).toContain("camara");
    expect(r.missing).toContain("sonido");
    expect(r.suggestions.length).toBe(r.missing.length);
  });
  it("detecta un prompt completo", () => {
    const r = reviewPrompt("Un zorro de peluche camina despacio por un prado de flores. Plano medio con travelling lateral. Luz dorada de atardecer. Estilo de animación 3D. Música suave de piano.");
    expect(r.score).toBe(7);
    expect(r.missing).toEqual([]);
  });
  it("vacío y muy largo", () => {
    expect(reviewPrompt("").score).toBe(0);
    expect(reviewPrompt("a b c").warnings.join(" ")).toMatch(/corto/);
  });
});

describe("corrección en servidor", () => {
  it("mcq / tf / number", () => {
    expect(gradeAnswer("mcq", { options: ["a", "b"], answer: 1 }, 1)).toBe(true);
    expect(gradeAnswer("mcq", { options: ["a", "b"], answer: 1 }, "1")).toBe(false);
    expect(gradeAnswer("tf", { answer: false }, false)).toBe(true);
    expect(gradeAnswer("number", { answer: 150 }, "150")).toBe(true);
    expect(gradeAnswer("number", { answer: 150 }, "abc")).toBe(false);
  });
  it("match y order", () => {
    expect(gradeAnswer("match", { left: ["x", "y"], right: ["1", "2"], answer: [1, 0] }, [1, 0])).toBe(true);
    expect(gradeAnswer("match", { left: ["x", "y"], right: ["1", "2"], answer: [1, 0] }, [0, 1])).toBe(false);
    expect(gradeAnswer("order", { items: ["a", "b", "c"] }, ["a", "b", "c"])).toBe(true);
    expect(gradeAnswer("order", { items: ["a", "b", "c"] }, ["b", "a", "c"])).toBe(false);
  });
  it("publicData no filtra la respuesta", () => {
    const p = publicData("mcq", { options: ["a", "b"], answer: 1 });
    expect(JSON.stringify(p)).not.toContain("answer");
    expect(publicData("order", { items: ["a", "b", "c", "d"] }).items.length).toBe(4);
  });
  it("validateData", () => {
    expect(validateData("mcq", { options: ["a"], answer: 0 })).toBeTruthy();
    expect(validateData("mcq", { options: ["a", "b"], answer: 1 })).toBeNull();
    expect(validateData("tf", { answer: "si" })).toBeTruthy();
  });
});

describe("constructor", () => {
  it("construye el prompt y detecta faltas", () => {
    expect(missingFromBuilder({}).length).toBe(7);
    const full = { sujeto: "gato", accion: "saltar", escenario: "playa", luz: "atardecer", plano: "medio", movimiento: "zoom", estilo: "acuarela", sonido: "musica" };
    expect(isBuilderComplete(full)).toBe(true);
    expect(reviewPrompt(buildPrompt(full)).score).toBe(7);
  });
});
