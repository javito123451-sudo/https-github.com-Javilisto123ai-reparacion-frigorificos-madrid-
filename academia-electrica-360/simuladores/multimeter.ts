/**
 * Polímetro virtual educativo sobre un circuito de práctica FIJO:
 *   Batería 12 V → R1 (100 Ω) en serie con la asociación en paralelo R2 (200 Ω) ‖ R3 (300 Ω).
 * Puntos: A (+ batería), B (entre R1 y el paralelo), C (retorno, − batería).
 * EXCLUSIVAMENTE VIRTUAL: no es una guía para medir instalaciones reales.
 */
import { simulate, type Circuit } from "./circuit";

export type Mode = "V" | "I" | "R";
export type Point = "A" | "B" | "C";
export type Branch = "R1" | "R2" | "R3" | "principal";

export const PRACTICE_BATTERY_V = 12;
export const PRACTICE: Circuit = {
  components: [
    { id: "BAT", kind: "battery", value: PRACTICE_BATTERY_V },
    { id: "R1", kind: "resistor", value: 100 },
    { id: "R2", kind: "resistor", value: 200 },
    { id: "R3", kind: "resistor", value: 300 },
  ],
  wires: [
    { from: "BAT.a", to: "R1.a" },
    { from: "R1.b", to: "R2.a" }, { from: "R1.b", to: "R3.a" },
    { from: "R2.b", to: "BAT.b" }, { from: "R3.b", to: "BAT.b" },
  ],
};


export interface Reading {
  ok: boolean;
  display: string;
  value?: number;
  unit?: string;
  warning?: string;
  meaning: string;
}

const num = (n: number, d = 3) => Number(n.toPrecision(d)).toString().replace(".", ",");

export function measureVoltage(red: Point, black: Point, energized = true): Reading {
  if (red === black) return { ok: false, display: "0,000 V", value: 0, unit: "V", meaning: "Las dos puntas están en el mismo punto: no hay diferencia de potencial entre un punto y él mismo." };
  const v = energized ? potential(red) - potential(black) : 0;
  return {
    ok: true, value: v, unit: "V", display: `${num(v)} V`,
    meaning: !energized
      ? "Con la batería desconectada no hay tensión en ningún punto: 0 V."
      : `La tensión se mide EN PARALELO entre dos puntos. Mide cuánta energía por unidad de carga se “gasta” entre ${red} y ${black}${v < 0 ? " (signo negativo: has puesto las puntas al revés)" : ""}.`,
  };
}

/** Potencial de cada punto tomando C (borne negativo) como referencia. */
function potential(p: Point): number {
  const r = simulate(PRACTICE);
  const vb = r.components["R2"].voltage; // B respecto a C
  const va = vb + r.components["R1"].voltage; // A respecto a C
  return p === "A" ? va : p === "B" ? vb : 0;
}

export function measureCurrent(branch: Branch, energized = true): Reading {
  const r = simulate(PRACTICE);
  const i = energized ? (branch === "principal" ? r.components["R1"].current : r.components[branch].current) : 0;
  return {
    ok: true, value: i, unit: "A", display: `${num(i * 1000, 4)} mA`,
    meaning: !energized
      ? "Sin tensión no circula corriente."
      : `La intensidad se mide EN SERIE: el amperímetro forma parte del camino de la corriente. ${branch === "principal" ? "En la rama principal circula toda la corriente, que luego se reparte entre R2 y R3." : `En la rama de ${branch} circula solo una parte de la corriente total.`}`,
  };
}

export function measureResistance(target: "R1" | "R2" | "R3" | "R2‖R3" | "total", batteryConnected: boolean): Reading {
  if (batteryConnected) {
    return {
      ok: false, display: "ERR", unit: "Ω",
      warning: "La resistencia solo se mide con el circuito SIN tensión y el componente aislado. Desconecta la batería virtual.",
      meaning: "El óhmetro inyecta su propia corriente de prueba; si hay tensión externa la lectura es errónea y el instrumento puede dañarse. Es una norma básica de medida.",
    };
  }
  const R = { R1: 100, R2: 200, R3: 300 };
  const par = (R.R2 * R.R3) / (R.R2 + R.R3);
  const value = target === "R1" ? R.R1 : target === "R2" ? R.R2 : target === "R3" ? R.R3 : target === "R2‖R3" ? par : R.R1 + par;
  return {
    ok: true, value, unit: "Ω", display: `${num(value, 4)} Ω`,
    meaning: target === "R2‖R3" ? "R2 y R3 están en paralelo: 1/Req = 1/200 + 1/300 → 120 Ω. Es menor que la menor de las dos." :
             target === "total" ? "Resistencia total vista por la batería: R1 en serie con (R2‖R3) = 100 + 120 = 220 Ω." :
             `Valor de ${target} medido con el circuito sin tensión.`,
  };
}
