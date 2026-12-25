// Corrección de preguntas (examen, actividad y ruleta). El navegador nunca decide la nota.
export type QType = "mcq" | "tf" | "case" | "match" | "order" | "number";

export interface McqData { options: string[]; answer: number; scenario?: string }
export interface TfData { answer: boolean }
export interface MatchData { left: string[]; right: string[]; answer: number[] }
export interface OrderData { items: string[] }
export interface NumberData { answer: number; unit?: string }

export function shuffled<T>(arr: T[], rnd: () => number = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Quita las respuestas correctas antes de enviar una pregunta al navegador. */
export function publicData(type: QType, data: any): any {
  switch (type) {
    case "mcq":
    case "case": return { options: data.options, scenario: data.scenario, image: data.image };
    case "tf": return {};
    case "match": return { left: data.left, right: data.right };
    case "order": {
      let s = shuffled<string>(data.items);
      let guard = 0;
      while (data.items.length > 1 && s.every((x, i) => x === data.items[i]) && guard++ < 10) s = shuffled<string>(data.items);
      return { items: s };
    }
    case "number": return { unit: data.unit, image: data.image };
  }
}

export function gradeAnswer(type: QType, data: any, response: unknown): boolean {
  try {
    switch (type) {
      case "mcq":
      case "case": return Number.isInteger(response) && response === (data as McqData).answer;
      case "tf": return typeof response === "boolean" && response === (data as TfData).answer;
      case "match": {
        const d = data as MatchData;
        return Array.isArray(response) && response.length === d.answer.length && d.answer.every((a, i) => response[i] === a);
      }
      case "order": {
        const d = data as OrderData;
        return Array.isArray(response) && response.length === d.items.length && d.items.every((a, i) => response[i] === a);
      }
      case "number": {
        const n = typeof response === "string" ? Number(response.replace(",", ".")) : response;
        return typeof n === "number" && Number.isFinite(n) && n === (data as NumberData).answer;
      }
    }
  } catch { /* respuesta mal formada = incorrecta */ }
  return false;
}

/** Correcta por pares (para la actividad de relacionar). */
export function matchDetail(data: MatchData, response: unknown): boolean[] {
  const r = Array.isArray(response) ? response : [];
  return data.answer.map((a, i) => r[i] === a);
}

/** Texto legible de la respuesta correcta, para la explicación. */
export function correctText(type: QType, data: any): string {
  switch (type) {
    case "mcq": case "case": return data.options[data.answer];
    case "tf": return data.answer ? "Verdadero" : "Falso";
    case "match": return data.left.map((l: string, i: number) => `${l} → ${data.right[data.answer[i]]}`).join(" · ");
    case "order": return data.items.map((x: string, i: number) => `${i + 1}. ${x}`).join(" · ");
    case "number": return `${data.answer}${data.unit ? " " + data.unit : ""}`;
  }
}

/** Validación estructural de datos de un reto/pregunta (administración). */
export function validateData(type: QType, d: any): string | null {
  if (!d || typeof d !== "object") return "Los datos deben ser un objeto JSON.";
  const strs = (a: any) => Array.isArray(a) && a.length > 0 && a.every((x) => typeof x === "string" && x.trim());
  switch (type) {
    case "mcq": case "case":
      if (!strs(d.options) || d.options.length < 2) return "Hacen falta al menos 2 opciones (options).";
      if (!Number.isInteger(d.answer) || d.answer < 0 || d.answer >= d.options.length) return "answer debe ser el índice (desde 0) de la opción correcta.";
      return null;
    case "tf": return typeof d.answer === "boolean" ? null : "answer debe ser true o false.";
    case "match":
      if (!strs(d.left) || !strs(d.right)) return "left y right deben ser listas de textos.";
      if (!Array.isArray(d.answer) || d.answer.length !== d.left.length || d.answer.some((a: any) => !Number.isInteger(a) || a < 0 || a >= d.right.length))
        return "answer debe tener un índice de right por cada elemento de left.";
      return null;
    case "order": return strs(d.items) && d.items.length >= 2 ? null : "items debe tener al menos 2 textos, en el orden correcto.";
    case "number": return typeof d.answer === "number" && Number.isFinite(d.answer) ? null : "answer debe ser un número.";
  }
}
