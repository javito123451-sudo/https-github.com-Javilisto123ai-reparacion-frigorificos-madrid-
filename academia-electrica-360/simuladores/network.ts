/** Resistencias equivalentes y reparto de tensión/corriente en serie y paralelo. EDUCATIVO. */

export interface Load { id: string; ohms: number; ratedV?: number; ratedW?: number; removed?: boolean }
export interface LoadResult { id: string; ohms: number; voltage: number; current: number; power: number; brightness: number; active: boolean }
export interface NetworkResult { mode: "serie" | "paralelo"; equivalent: number; totalCurrent: number; totalPower: number; loads: LoadResult[]; openCircuit: boolean }

const nominalPower = (l: Load) => (l.ratedV && l.ratedW ? l.ratedW : (6 * 6) / Math.max(l.ohms, 1e-9));

export function seriesParallel(mode: "serie" | "paralelo", sourceV: number, loads: Load[]): NetworkResult {
  const present = loads.filter((l) => !l.removed);
  if (mode === "serie") {
    // Si se retira (desenrosca) una carga, el circuito en serie queda abierto: no pasa corriente.
    const open = present.length !== loads.length || loads.length === 0;
    const eq = loads.reduce((s, l) => s + l.ohms, 0);
    const I = open ? 0 : sourceV / eq;
    const res = loads.map((l): LoadResult => {
      const v = open ? 0 : I * l.ohms;
      const p = v * I;
      return { id: l.id, ohms: l.ohms, voltage: v, current: I, power: p, brightness: Math.min(p / nominalPower(l), 1.5), active: !l.removed && !open };
    });
    return { mode, equivalent: eq, totalCurrent: I, totalPower: sourceV * I, loads: res, openCircuit: open };
  }
  const g = present.reduce((s, l) => s + 1 / l.ohms, 0);
  const eq = g > 0 ? 1 / g : Infinity;
  const I = g > 0 ? sourceV * g : 0;
  const res = loads.map((l): LoadResult => {
    if (l.removed) return { id: l.id, ohms: l.ohms, voltage: 0, current: 0, power: 0, brightness: 0, active: false };
    const i = sourceV / l.ohms;
    const p = sourceV * i;
    return { id: l.id, ohms: l.ohms, voltage: sourceV, current: i, power: p, brightness: Math.min(p / nominalPower(l), 1.5), active: true };
  });
  return { mode, equivalent: eq, totalCurrent: I, totalPower: sourceV * I, loads: res, openCircuit: present.length === 0 };
}
