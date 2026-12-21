/**
 * Motor de simulación de circuitos de corriente continua (EXCLUSIVAMENTE VIRTUAL Y EDUCATIVO).
 *
 * Método: análisis nodal modificado (MNA) resuelto por eliminación gaussiana con pivoteo parcial.
 * Modelo ideal simplificado: baterías con pequeña resistencia interna, bombillas como resistencias
 * fijas, interruptor cerrado ≈ 1 mΩ, interruptor abierto = circuito abierto.
 *
 * Este módulo se ejecuta tanto en el navegador (para interactividad) como en el servidor
 * (para validar los retos del laboratorio: el servidor nunca se fía del resultado del cliente).
 */

export type ComponentKind = "battery" | "switch" | "bulb" | "resistor";

export interface CircuitComponent {
  id: string;
  kind: ComponentKind;
  /** battery: tensión en V · resistor: ohmios · bulb: tensión nominal V (la potencia nominal está en `watts`) */
  value: number;
  /** bulb: potencia nominal en W */
  watts?: number;
  /** switch: true = cerrado */
  closed?: boolean;
}

/** Cada componente tiene dos terminales: `${id}.a` y `${id}.b` (a = positivo en la batería). */
export interface Wire { from: string; to: string }

export interface Circuit { components: CircuitComponent[]; wires: Wire[] }

export const BATTERY_INTERNAL_OHMS = 0.1;
export const SWITCH_CLOSED_OHMS = 0.001;
/** Una bombilla se "funde" (virtualmente) si supera este múltiplo de su potencia nominal. */
export const BULB_BURN_FACTOR = 1.5;
export const SHORT_CIRCUIT_AMPS = 20;

export interface ComponentResult {
  id: string;
  kind: ComponentKind;
  /** Diferencia de potencial terminal a − terminal b (V). */
  voltage: number;
  /** Corriente que circula de a hacia b a través del componente (A). En batería positiva = descarga. */
  current: number;
  power: number;
  /** Solo bombillas: potencia / potencia nominal (0 = apagada, 1 = brillo nominal). */
  brightness?: number;
  burnt?: boolean;
  conducting: boolean;
}

export interface CircuitResult {
  components: Record<string, ComponentResult>;
  nodeVoltages: Record<string, number>;
  /** El circuito tiene al menos una batería con un camino cerrado de corriente. */
  closedLoop: boolean;
  shortCircuit: boolean;
  /** Mensajes educativos sobre el estado del circuito. */
  notes: string[];
  burntBulbs: string[];
}

export const terminals = (c: CircuitComponent) => [`${c.id}.a`, `${c.id}.b`] as const;

export function componentResistance(c: CircuitComponent): number | null {
  switch (c.kind) {
    case "resistor": return Math.max(c.value, 1e-6);
    case "bulb": {
      const w = c.watts ?? 3;
      return (c.value * c.value) / w;
    }
    case "switch": return c.closed ? SWITCH_CLOSED_OHMS : null; // null = abierto
    case "battery": return BATTERY_INTERNAL_OHMS;
  }
}

/** Resuelve Ax = b por eliminación gaussiana con pivoteo parcial. */
export function solveLinear(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
    if (Math.abs(M[piv][col]) < 1e-18) continue;
    [M[col], M[piv]] = [M[piv], M[col]];
    for (let r = col + 1; r < n; r++) {
      const f = M[r][col] / M[col][col];
      if (f === 0) continue;
      for (let k = col; k <= n; k++) M[r][k] -= f * M[col][k];
    }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = M[i][n];
    for (let k = i + 1; k < n; k++) s -= M[i][k] * x[k];
    x[i] = Math.abs(M[i][i]) < 1e-18 ? 0 : s / M[i][i];
  }
  return x;
}

class UnionFind {
  private p = new Map<string, string>();
  find(a: string): string {
    if (!this.p.has(a)) this.p.set(a, a);
    let r = a;
    while (this.p.get(r) !== r) r = this.p.get(r)!;
    let c = a;
    while (this.p.get(c) !== r) { const n = this.p.get(c)!; this.p.set(c, r); c = n; }
    return r;
  }
  union(a: string, b: string) { this.p.set(this.find(a), this.find(b)); }
}

export function simulate(circuit: Circuit, opts: { burnt?: Set<string> } = {}): CircuitResult {
  const burntIn = opts.burnt ?? new Set<string>();
  const uf = new UnionFind();
  for (const c of circuit.components) for (const t of terminals(c)) uf.find(t);
  for (const w of circuit.wires) uf.union(w.from, w.to);

  // Numerar nodos
  const nodeIds = new Map<string, number>();
  const nodeOf = (t: string) => {
    const r = uf.find(t);
    if (!nodeIds.has(r)) nodeIds.set(r, nodeIds.size);
    return nodeIds.get(r)!;
  };
  for (const c of circuit.components) for (const t of terminals(c)) nodeOf(t);

  // Componentes activos (conductores). Interruptor abierto y bombilla fundida = abiertos.
  type Branch = { c: CircuitComponent; a: number; b: number; g: number };
  const branches: Branch[] = [];
  const sources: { c: CircuitComponent; a: number; b: number }[] = [];
  for (const c of circuit.components) {
    const a = nodeOf(`${c.id}.a`), b = nodeOf(`${c.id}.b`);
    if (c.kind === "battery") { sources.push({ c, a, b }); continue; }
    if (c.kind === "bulb" && burntIn.has(c.id)) continue;
    const r = componentResistance(c);
    if (r === null) continue;
    branches.push({ c, a, b, g: 1 / r });
  }

  const nNodes = nodeIds.size;
  // Incógnitas: tensiones de nodos 1..n-1 (nodo 0 = tierra) + corriente de cada fuente (batería ideal en serie con r interna → fuente de Norton equivalente)
  // Simplificación: batería = fuente de tensión ideal V en serie con resistencia interna r → equivalente de Norton I=V/r en paralelo con 1/r.
  const size = Math.max(nNodes - 1, 0);
  const G: number[][] = Array.from({ length: size }, () => new Array(size).fill(0));
  const I: number[] = new Array(size).fill(0);
  const idx = (n: number) => n - 1; // nodo 0 es tierra
  const stamp = (a: number, b: number, g: number) => {
    if (a > 0) G[idx(a)][idx(a)] += g;
    if (b > 0) G[idx(b)][idx(b)] += g;
    if (a > 0 && b > 0) { G[idx(a)][idx(b)] -= g; G[idx(b)][idx(a)] -= g; }
  };
  for (const br of branches) stamp(br.a, br.b, br.g);
  for (const s of sources) {
    const g = 1 / BATTERY_INTERNAL_OHMS;
    stamp(s.a, s.b, g);
    const inorton = s.c.value * g; // corriente que la fuente impulsa desde b hacia a (a = positivo)
    if (s.a > 0) I[idx(s.a)] += inorton;
    if (s.b > 0) I[idx(s.b)] -= inorton;
  }
  // Conductancia mínima a tierra para evitar matrices singulares en redes flotantes
  for (let i = 0; i < size; i++) G[i][i] += 1e-12;

  const v = size ? solveLinear(G, I) : [];
  const V = (n: number) => (n === 0 ? 0 : v[idx(n)]);

  const result: CircuitResult = { components: {}, nodeVoltages: {}, closedLoop: false, shortCircuit: false, notes: [], burntBulbs: [] };
  for (const [root, n] of nodeIds) result.nodeVoltages[root] = V(n);

  for (const c of circuit.components) {
    const a = nodeOf(`${c.id}.a`), b = nodeOf(`${c.id}.b`);
    let voltage = V(a) - V(b);
    let current = 0;
    let conducting = true;
    if (c.kind === "battery") {
      // tensión en bornes y corriente de descarga
      current = (c.value - voltage) / BATTERY_INTERNAL_OHMS;
    } else if (c.kind === "bulb" && burntIn.has(c.id)) {
      conducting = false;
    } else {
      const r = componentResistance(c);
      if (r === null) { conducting = false; current = 0; }
      else current = voltage / r;
    }
    // Ruido numérico del solver (conductancia mínima a masa): por debajo de 1 nV / 1 nA se considera cero.
    const snap = (x: number) => (Math.abs(x) < 1e-9 ? 0 : x);
    voltage = snap(voltage); current = snap(current);
    const power = snap(c.kind === "battery" ? voltage * current : Math.abs(voltage * current));
    const cr: ComponentResult = { id: c.id, kind: c.kind, voltage, current, power, conducting };
    if (c.kind === "bulb") {
      const pn = c.watts ?? 3;
      cr.brightness = burntIn.has(c.id) ? 0 : Math.min(power / pn, BULB_BURN_FACTOR);
      cr.burnt = burntIn.has(c.id);
      if (!cr.burnt && power > pn * BULB_BURN_FACTOR) {
        cr.burnt = true;
        result.burntBulbs.push(c.id);
      }
    }
    result.components[c.id] = cr;
  }

  const batt = circuit.components.filter((c) => c.kind === "battery");
  result.closedLoop = batt.some((b) => Math.abs(result.components[b.id].current) > 1e-6);
  result.shortCircuit = batt.some((b) => Math.abs(result.components[b.id].current) > SHORT_CIRCUIT_AMPS);

  // Notas educativas
  if (!batt.length) result.notes.push("No hay ninguna fuente de energía: sin batería no hay tensión que impulse la corriente.");
  else if (!result.closedLoop) result.notes.push("Circuito ABIERTO: no existe un camino cerrado para los electrones, por eso no circula corriente.");
  else result.notes.push("Circuito CERRADO: hay un camino continuo desde un borne de la batería hasta el otro, y la corriente circula.");
  if (result.shortCircuit) result.notes.push("¡Cortocircuito virtual! La corriente es enorme porque no hay carga que la limite. En la realidad esto puede provocar calentamiento peligroso o incendio.");
  for (const c of circuit.components) if (c.kind === "bulb") {
    const r = result.components[c.id];
    if (r.burnt) result.notes.push(`La bombilla ${c.id} ha superado ${BULB_BURN_FACTOR}× su potencia nominal y se ha fundido (virtualmente). Una resistencia en serie limita la corriente.`);
  }
  return result;
}

/** Aplica el fundido (virtual) de bombillas de forma iterativa hasta estabilizar. */
export function simulateWithBurn(circuit: Circuit, already: Set<string> = new Set()): { result: CircuitResult; burnt: Set<string> } {
  const burnt = new Set(already);
  for (let i = 0; i < 6; i++) {
    const r = simulate(circuit, { burnt });
    const fresh = r.burntBulbs.filter((id) => !burnt.has(id));
    if (!fresh.length) {
      for (const id of burnt) if (r.components[id]) { r.components[id].burnt = true; r.components[id].brightness = 0; }
      const lost = [...burnt].filter((id) => !already.has(id));
      for (const id of lost) if (!r.notes.some((n) => n.includes(id))) r.notes.push(`La bombilla ${id} ha superado ${BULB_BURN_FACTOR}× su potencia nominal y se ha fundido (virtualmente). Una resistencia en serie limita la corriente.`);
      return { result: r, burnt };
    }
    fresh.forEach((id) => burnt.add(id));
  }
  return { result: simulate(circuit, { burnt }), burnt };
}
