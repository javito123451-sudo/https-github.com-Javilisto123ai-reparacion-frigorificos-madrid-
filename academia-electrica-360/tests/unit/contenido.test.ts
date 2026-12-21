// Valida TODO el contenido publicado de los cursos: esquemas, soluciones coherentes, recursos y visuales existentes.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { validateQuestion } from "@/evaluaciones/schemas";
import { gradeQuestion, gradeQuiz } from "@/evaluaciones/engine";

const ROOT = process.cwd();
const course = JSON.parse(fs.readFileSync(path.join(ROOT, "courses/electricidad-desde-cero/course.json"), "utf8"));
const lessons: { dir: string; title: string }[] = [];
course.modules.forEach((m: any, mi: number) => m.lessons.forEach((l: any, li: number) => {
  if (l.status === "published") lessons.push({ dir: `courses/electricidad-desde-cero/modulo-${String(mi + 1).padStart(2, "0")}/leccion-${String(li + 1).padStart(2, "0")}`, title: l.title });
}));
const answerFor = (q: any) => { const s = q.solution; switch (q.type) { case "mcq": case "case": case "tf": return s.correct; case "match": return s.pairs; case "identify": case "fill": return s.answers; case "order": return s.order; case "calc": return String(s.value); } };

describe("contenido publicado", () => {
  it("hay lecciones publicadas", () => expect(lessons.length).toBeGreaterThanOrEqual(4));
  for (const L of lessons) describe(L.title, () => {
    const read = (f: string) => JSON.parse(fs.readFileSync(path.join(ROOT, L.dir, f), "utf8"));
    it("slides con narración, visual existente y duración razonable", () => {
      const slides = read("slides.json");
      expect(slides.length).toBeGreaterThanOrEqual(10);
      for (const s of slides) { expect(s.narration.length).toBeGreaterThan(60); if (s.visual) expect(fs.existsSync(path.join(ROOT, "public/illustrations", s.visual + ".svg")), s.visual).toBe(true); }
      expect(slides.reduce((a: number, s: any) => a + s.seconds, 0)).toBeGreaterThan(360);
    });
    it("apuntes: las imágenes referenciadas existen", () => {
      const md = fs.readFileSync(path.join(ROOT, L.dir, "apuntes.md"), "utf8");
      for (const m of md.matchAll(/\]\(\/illustrations\/([^)]+)\)/g)) expect(fs.existsSync(path.join(ROOT, "public/illustrations", m[1])), m[1]).toBe(true);
    });
    it("recursos descargables existen", () => { for (const r of read("leccion.json").resources) expect(fs.existsSync(path.join(ROOT, r.file)), r.file).toBe(true); });
    it("glosario con definiciones", () => { const g = read("glosario.json"); expect(g.length).toBeGreaterThanOrEqual(10); for (const x of g) { expect(x.term).toBeTruthy(); expect(x.definition.length).toBeGreaterThan(15); } });
    for (const f of ["actividad.json", "examen.json"]) it(`${f}: preguntas válidas y resolubles con su solución`, () => {
      const z = read(f); if (f === "examen.json") expect(z.questions.length).toBe(10);
      for (const q of z.questions) { const v = validateQuestion({ type: q.type, prompt: q.prompt, points: q.points, data: q.data, solution: q.solution, explanation: q.explanation, review_topic: q.review_topic }); expect(v, q.prompt).toEqual([]); expect(q.explanation.length).toBeGreaterThan(10); expect(gradeQuestion({ ...q, id: 1 }, answerFor(q) as any).correct, q.prompt).toBe(true); }
      const qs = z.questions.map((q: any, i: number) => ({ ...q, id: i + 1 }));
      const ans = Object.fromEntries(qs.map((q: any) => [String(q.id), answerFor(q)]));
      expect(gradeQuiz(qs, ans, z.pass_percent).percent).toBe(100);
      expect(gradeQuiz(qs, {}, z.pass_percent).percent).toBe(0);
    });
  });
});
