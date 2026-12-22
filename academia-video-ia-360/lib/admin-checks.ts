import { str, bad } from "./api";
import { validateData } from "./grading";
import { gradeType } from "./roulette";

export const CHALLENGE_TYPES = ["quick", "truefalse", "gap", "shot", "credits", "complete", "order"];
export function checkChallenge(b: any) {
  if (!CHALLENGE_TYPES.includes(b.type)) throw bad("Tipo de reto no válido");
  const data = typeof b.data === "string" ? (() => { try { return JSON.parse(b.data); } catch { throw bad("Los datos no son un JSON válido"); } })() : b.data;
  const err = validateData(gradeType(b.type), data);
  if (err) throw bad(err);
  if (b.type === "shot" && !data.scene) throw bad("Un reto «Adivina la toma» necesita scene: { subject, escenario, luz, plano }");
  return { type: b.type as string, prompt: str(b.prompt, "Enunciado", 1000), data, explanation: str(b.explanation, "Explicación", 1000), active: b.active !== false };
}
export function checkTool(b: any) {
  const opt = (v: unknown, n: string, max: number) => (typeof v === "string" ? str(v || " ", n, max, 0) : "");
  let src = opt(b.source_url, "Fuente", 500);
  if (src && !/^https:\/\//i.test(src)) throw bad("La fuente debe ser una URL https://");
  let date: string | null = null;
  if (b.reviewed_on) { if (!/^\d{4}-\d{2}-\d{2}$/.test(b.reviewed_on) || isNaN(Date.parse(b.reviewed_on))) throw bad("Fecha de revisión no válida (AAAA-MM-DD)"); date = b.reviewed_on; }
  return { name: str(b.name, "Nombre", 120), model: opt(b.model, "Modelo", 200), clip_seconds: opt(b.clip_seconds, "Duración", 100), credits: opt(b.credits, "Créditos", 200), source_url: src, reviewed_on: date, notes: opt(b.notes, "Notas", 2000) };
}
