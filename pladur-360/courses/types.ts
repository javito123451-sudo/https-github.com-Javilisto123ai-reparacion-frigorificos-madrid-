export type Block =
  | { t: "h"; text: string }
  | { t: "p"; text: string }
  | { t: "ul"; items: string[] }
  | { t: "note"; text: string }
  | { t: "warn"; text: string }
  | { t: "verify"; text: string }
  | { t: "diagram"; key: string; caption: string };

export interface Q {
  type: "single" | "tf" | "match" | "order" | "numeric" | "identify" | "case";
  prompt: string;
  payload: any;
  answer: any;
  explanation: string;
  topic?: string;
}

export interface LessonDef {
  slug: string;
  title: string;
  durationMin?: number;
  objectives?: string[];
  content?: Block[];
  glossary?: Array<{ term: string; def: string }>;
  activity?: any;
  animation?: string;
  quiz?: Q[];
  guion?: string;
}

export interface ModuleDef {
  slug: string;
  title: string;
  summary: string;
  status: "disponible" | "borrador" | "proximamente";
  lessons: LessonDef[];
  finalExam?: Q[];
}

export const tf = (prompt: string, value: boolean, explanation: string, topic?: string): Q => ({
  type: "tf", prompt, payload: { options: [{ id: "v", text: "Verdadero" }, { id: "f", text: "Falso" }] },
  answer: { id: value ? "v" : "f" }, explanation, topic,
});

export const single = (prompt: string, options: string[], correct: number, explanation: string, topic?: string, type: Q["type"] = "single", extra: object = {}): Q => ({
  type, prompt, payload: { options: options.map((text, i) => ({ id: String.fromCharCode(97 + i), text })), ...extra },
  answer: { id: String.fromCharCode(97 + correct) }, explanation, topic,
});
