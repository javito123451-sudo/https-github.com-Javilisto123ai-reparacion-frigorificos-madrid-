/** Ley de Ohm: V = I × R. Cálculo con desarrollo paso a paso en español. EDUCATIVO. */

export type OhmTarget = "V" | "I" | "R";
export interface OhmInput { V?: number; I?: number; R?: number }
export interface OhmResult {
  ok: boolean;
  error?: string;
  target: OhmTarget;
  value?: number;
  unit?: string;
  formula?: string;
  steps: string[];
  explanation: string;
  power?: number;
}

const UNIT: Record<OhmTarget, string> = { V: "V", I: "A", R: "Ω" };
const NAME: Record<OhmTarget, string> = { V: "tensión", I: "intensidad", R: "resistencia" };

/** Formatea con cifras significativas razonables (sin ruido de coma flotante). */
export function fmt(n: number, digits = 4): string {
  if (!Number.isFinite(n)) return "—";
  if (n === 0) return "0";
  const abs = Math.abs(n);
  if (abs >= 1e6 || abs < 1e-3) return n.toExponential(digits - 1).replace(".", ",");
  const s = Number(n.toPrecision(digits)).toString();
  return s.replace(".", ",");
}

export function solveOhm(target: OhmTarget, given: OhmInput): OhmResult {
  const base = { target, steps: [] as string[], explanation: "" };
  const need = (["V", "I", "R"] as OhmTarget[]).filter((k) => k !== target);
  for (const k of need) {
    const x = given[k];
    if (x === undefined || !Number.isFinite(x)) return { ok: false, ...base, error: `Introduce un valor numérico para la ${NAME[k]} (${k}).` };
    if (x < 0) return { ok: false, ...base, error: `La ${NAME[k]} no puede ser negativa en este simulador (valores en módulo).` };
  }
  const { V, I, R } = given;
  let value: number, formula: string, steps: string[], explanation: string;
  if (target === "V") {
    if (I === undefined || R === undefined) return { ok: false, ...base, error: "Faltan datos." };
    value = I * R;
    formula = "V = I × R";
    steps = [`Datos: I = ${fmt(I)} A ; R = ${fmt(R)} Ω`, `Fórmula: ${formula}`, `Sustitución: V = ${fmt(I)} A × ${fmt(R)} Ω`, `Resultado: V = ${fmt(value)} V`];
    explanation = `Para que una corriente de ${fmt(I)} A atraviese una resistencia de ${fmt(R)} Ω, hace falta una diferencia de potencial de ${fmt(value)} V entre sus extremos. A más resistencia, más tensión se necesita para la misma corriente.`;
  } else if (target === "I") {
    if (V === undefined || R === undefined) return { ok: false, ...base, error: "Faltan datos." };
    if (R === 0) return { ok: false, ...base, error: "R = 0 Ω daría una corriente infinita (cortocircuito ideal). En la realidad la corriente solo queda limitada por la resistencia de los conductores y la fuente, y es muy peligrosa. Usa un valor mayor que 0." };
    value = V / R;
    formula = "I = V / R";
    steps = [`Datos: V = ${fmt(V)} V ; R = ${fmt(R)} Ω`, `Despeje: de V = I × R se obtiene ${formula}`, `Sustitución: I = ${fmt(V)} V / ${fmt(R)} Ω`, `Resultado: I = ${fmt(value)} A`];
    explanation = `Con ${fmt(V)} V aplicados a ${fmt(R)} Ω circula una intensidad de ${fmt(value)} A. Si aumentas la resistencia, la corriente disminuye; si aumentas la tensión, aumenta.`;
  } else {
    if (V === undefined || I === undefined) return { ok: false, ...base, error: "Faltan datos." };
    if (I === 0) return { ok: false, ...base, error: "Con I = 0 A la resistencia no puede determinarse (división entre cero): el circuito está abierto o no hay tensión aplicada. Usa un valor mayor que 0." };
    value = V / I;
    formula = "R = V / I";
    steps = [`Datos: V = ${fmt(V)} V ; I = ${fmt(I)} A`, `Despeje: de V = I × R se obtiene ${formula}`, `Sustitución: R = ${fmt(V)} V / ${fmt(I)} A`, `Resultado: R = ${fmt(value)} Ω`];
    explanation = `Si con ${fmt(V)} V circulan ${fmt(I)} A, el elemento ofrece una resistencia de ${fmt(value)} Ω. La resistencia mide cuánto se opone un material al paso de la corriente.`;
  }
  const Vf = target === "V" ? value : V!;
  const If = target === "I" ? value : I!;
  const power = Vf * If;
  return { ok: true, target, value, unit: UNIT[target], formula, steps, explanation, power };
}
