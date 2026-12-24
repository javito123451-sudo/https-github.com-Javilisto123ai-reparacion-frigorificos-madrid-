import type { SystemSheetParams } from "./sheets";

export interface Hueco { anchoM: number; altoM: number; puerta: boolean }
export interface CalcInput {
  longitudM: number;
  alturaM: number;
  caras: 1 | 2;
  capas: number;
  huecos: Hueco[];
  desperdicio: { placaPct: number; perfileriaPct: number; aislamientoPct: number; tornilleriaPct: number };
}
export interface CalcLine { concepto: string; valor: number | null; unidad: string; formula: string; nota?: string }
export interface CalcResult {
  ok: boolean;
  errores: string[];
  faltantes: string[];
  lineas: CalcLine[];
  hipotesis: string[];
  limitaciones: string[];
  aviso: string;
}

export const AVISO =
  "Estimación educativa. No sustituye un despiece ni una medición profesional, ni la documentación técnica del sistema elegido.";

const LIMITACIONES = [
  "No se descuentan montantes que quedan dentro de los huecos ni se calculan dinteles, refuerzos ni cargas.",
  "El número de tornillos se deduce solo de las separaciones de la ficha (retícula montante × tornillo); no incluye tornillos de perímetro, encuentros ni piezas especiales.",
  "El despiece real de placas depende del aprovechamiento de recortes, del sentido de colocación y del replanteo de juntas.",
  "Los metros de junta son una estimación geométrica (juntas verticales entre placas y juntas horizontales por altura de placa), sin esquinas ni encuentros.",
  "Si un dato no figura en la ficha del sistema, el resultado correspondiente no se calcula: nunca se sustituye por un valor inventado.",
];

const pos = (n: unknown): n is number => typeof n === "number" && isFinite(n) && n > 0;

export function calcularMateriales(p: SystemSheetParams, input: CalcInput): CalcResult {
  const errores: string[] = [];
  const faltantes: string[] = [];
  if (!pos(input.longitudM)) errores.push("La longitud de la pared debe ser mayor que 0.");
  if (!pos(input.alturaM)) errores.push("La altura debe ser mayor que 0.");
  if (!Number.isInteger(input.capas) || input.capas < 1 || input.capas > p.capasMax)
    errores.push(`El número de capas debe estar entre 1 y ${p.capasMax} (límite de la ficha).`);
  if (![1, 2].includes(input.caras)) errores.push("Las caras revestidas deben ser 1 o 2.");
  for (const [i, h] of input.huecos.entries()) {
    if (!pos(h.anchoM) || !pos(h.altoM)) errores.push(`Hueco ${i + 1}: dimensiones no válidas.`);
    else if (h.anchoM > input.longitudM || h.altoM > input.alturaM) errores.push(`Hueco ${i + 1}: mayor que la pared.`);
  }
  for (const [k, v] of Object.entries(input.desperdicio))
    if (!(typeof v === "number" && v >= 0 && v <= 100)) errores.push(`Desperdicio (${k}) debe estar entre 0 y 100 %.`);
  const huecosArea = input.huecos.reduce((s, h) => s + (pos(h.anchoM) && pos(h.altoM) ? h.anchoM * h.altoM : 0), 0);
  if (pos(input.longitudM) && pos(input.alturaM) && huecosArea >= input.longitudM * input.alturaM)
    errores.push("La superficie de los huecos iguala o supera la de la pared.");

  const need = (label: string, v: unknown) => { if (!pos(v)) { faltantes.push(label); return false; } return true; };

  const result: CalcResult = {
    ok: false, errores, faltantes, lineas: [], hipotesis: [], limitaciones: LIMITACIONES, aviso: AVISO,
  };
  if (errores.length) return result;

  const L = input.longitudM, H = input.alturaM, d = input.desperdicio;
  const areaBruta = L * H;
  const areaNeta = areaBruta - huecosArea;
  const lineas = result.lineas;
  const push = (l: CalcLine) => lineas.push(l);
  const r2 = (n: number) => Math.round(n * 100) / 100;

  push({ concepto: "Superficie bruta de pared", valor: r2(areaBruta), unidad: "m²", formula: "L × H" });
  push({ concepto: "Superficie de huecos", valor: r2(huecosArea), unidad: "m²", formula: "Σ (ancho × alto)" });
  push({ concepto: "Superficie neta a revestir (por cara y capa)", valor: r2(areaNeta), unidad: "m²", formula: "L × H − huecos" });
  const supPlaca = areaNeta * input.caras * input.capas;
  push({ concepto: "Superficie de placa necesaria", valor: r2(supPlaca), unidad: "m²", formula: "superficie neta × caras × capas" });

  // Placas
  if (need("Ancho de placa", p.placa.anchoMm) && need("Alto de placa", p.placa.altoMm)) {
    const areaPlaca = (p.placa.anchoMm! * p.placa.altoMm!) / 1e6;
    const conDesp = supPlaca * (1 + d.placaPct / 100);
    push({ concepto: "Superficie de placa con desperdicio", valor: r2(conDesp), unidad: "m²", formula: `superficie × (1 + ${d.placaPct}/100)` });
    push({
      concepto: "Número estimado de placas", valor: Math.ceil(conDesp / areaPlaca - 1e-9), unidad: "ud",
      formula: `⌈ superficie con desperdicio ÷ ${r2(areaPlaca)} m² por placa ⌉`,
    });
  }

  // Perfilería
  const canalInf = L - input.huecos.filter((h) => h.puerta).reduce((s, h) => s + h.anchoM, 0);
  const canalML = (L + Math.max(canalInf, 0)) * (1 + d.perfileriaPct / 100);
  push({
    concepto: "Canales (metros lineales)", valor: r2(canalML), unidad: "m",
    formula: `(L canal superior + (L − anchos de puertas) canal inferior) × (1 + ${d.perfileriaPct}/100)`,
  });
  if (pos(p.perfileria.longitudCanalMm))
    push({ concepto: "Canales (piezas)", valor: Math.ceil(canalML / (p.perfileria.longitudCanalMm / 1000) - 1e-9), unidad: "ud", formula: `⌈ metros ÷ ${p.perfileria.longitudCanalMm / 1000} m por pieza ⌉` });
  else faltantes.push("Longitud comercial del canal");

  if (need("Separación entre montantes", p.perfileria.separacionMontantesMm)) {
    const sep = p.perfileria.separacionMontantesMm! / 1000;
    const base = Math.ceil(L / sep - 1e-9) + 1;
    let extra = 0;
    if (input.huecos.length) {
      if (need("Montantes adicionales por hueco", p.perfileria.montantesExtraPorHueco ?? 0.0001) || p.perfileria.montantesExtraPorHueco === 0)
        extra = input.huecos.length * (p.perfileria.montantesExtraPorHueco ?? 0);
    }
    push({ concepto: "Montantes (posiciones)", valor: base + extra, unidad: "ud", formula: `⌈ L ÷ ${sep} ⌉ + 1 + huecos × ${p.perfileria.montantesExtraPorHueco ?? "?"}` });
    if (need("Longitud comercial del montante", p.perfileria.longitudMontanteMm)) {
      const piezas = Math.ceil(H / (p.perfileria.longitudMontanteMm! / 1000) - 1e-9);
      const total = Math.ceil((base + extra) * piezas * (1 + d.perfileriaPct / 100) - 1e-9);
      push({
        concepto: "Número estimado de montantes", valor: total, unidad: "ud",
        formula: `⌈ posiciones × ⌈ H ÷ ${p.perfileria.longitudMontanteMm! / 1000} ⌉ × (1 + ${d.perfileriaPct}/100) ⌉`,
      });
      push({ concepto: "Montantes (metros lineales útiles)", valor: r2((base + extra) * H), unidad: "m", formula: "posiciones × H" });
    }
  }

  // Tornillería
  if (need("Separación entre montantes", p.perfileria.separacionMontantesMm) && need("Separación de tornillos (1.ª capa)", p.fijacion.separacionTornillosCapa1Mm)) {
    const sepM = p.perfileria.separacionMontantesMm! / 1000;
    let total = 0; let okAll = true;
    for (let c = 1; c <= input.capas; c++) {
      const s = c === 1 ? p.fijacion.separacionTornillosCapa1Mm : p.fijacion.separacionTornillosCapa2Mm;
      if (!pos(s)) { faltantes.push(`Separación de tornillos (capa ${c})`); okAll = false; break; }
      total += areaNeta * input.caras * (1 / (sepM * (s / 1000)));
    }
    if (okAll) {
      const conD = Math.ceil(total * (1 + d.tornilleriaPct / 100) - 1e-9);
      push({
        concepto: "Tornillería estimada (placa-perfil)", valor: conD, unidad: "ud",
        formula: `Σ capas [ superficie neta × caras ÷ (sep. montantes × sep. tornillos de la capa) ] × (1 + ${d.tornilleriaPct}/100)`,
        nota: "Retícula teórica; ver limitaciones.",
      });
    }
  }

  // Aislamiento
  if (p.aislamiento.incluido) {
    if (need("Ancho del panel de aislamiento", p.aislamiento.anchoPanelMm) && need("Largo del panel de aislamiento", p.aislamiento.largoPanelMm)) {
      const aP = (p.aislamiento.anchoPanelMm! * p.aislamiento.largoPanelMm!) / 1e6;
      const conD = areaNeta * (1 + d.aislamientoPct / 100);
      push({ concepto: "Aislamiento (superficie con desperdicio)", valor: r2(conD), unidad: "m²", formula: `superficie neta × (1 + ${d.aislamientoPct}/100)` });
      push({ concepto: "Paneles de aislamiento estimados", valor: Math.ceil(conD / aP - 1e-9), unidad: "ud", formula: `⌈ superficie ÷ ${r2(aP)} m² por panel ⌉` });
    }
  } else {
    push({ concepto: "Aislamiento", valor: 0, unidad: "m²", formula: "El sistema de la ficha no incluye aislamiento" });
  }

  // Juntas
  if (need("Ancho de placa", p.placa.anchoMm) && need("Alto de placa", p.placa.altoMm)) {
    const aw = p.placa.anchoMm! / 1000, ah = p.placa.altoMm! / 1000;
    const vert = Math.max(Math.ceil(L / aw - 1e-9) - 1, 0) * H;
    const horiz = Math.max(Math.ceil(H / ah - 1e-9) - 1, 0) * L;
    const juntaML = (vert + horiz) * input.caras;
    push({
      concepto: "Metros lineales de junta a tratar (capa vista)", valor: r2(juntaML), unidad: "m",
      formula: "( (⌈L ÷ ancho placa⌉−1) × H + (⌈H ÷ alto placa⌉−1) × L ) × caras",
    });
    if (pos(p.juntas.consumoCintaMPorMJunta))
      push({ concepto: "Cinta de juntas", valor: r2(juntaML * p.juntas.consumoCintaMPorMJunta!), unidad: "m", formula: `metros de junta × ${p.juntas.consumoCintaMPorMJunta}` });
    if (pos(p.juntas.consumoPastaKgPorM))
      push({ concepto: "Pasta de juntas", valor: r2(juntaML * p.juntas.consumoPastaKgPorM!), unidad: "kg", formula: `metros de junta × ${p.juntas.consumoPastaKgPorM} kg/m` });
    else faltantes.push("Consumo de pasta de juntas (kg/m) — consultar ficha del fabricante");
  }

  result.hipotesis = [
    `Pared recta de ${L} m × ${H} m, ${input.caras} cara(s) revestida(s), ${input.capas} capa(s) por cara.`,
    "Las dimensiones de placa, perfilería, separaciones y fijaciones proceden exclusivamente de la ficha del sistema seleccionada.",
    `Desperdicio aplicado: placa ${d.placaPct} %, perfilería ${d.perfileriaPct} %, aislamiento ${d.aislamientoPct} %, tornillería ${d.tornilleriaPct} %.`,
    "El canal inferior se interrumpe en el ancho de las puertas; el canal superior es continuo.",
    "Todas las cantidades se redondean hacia arriba a unidades enteras de venta cuando corresponde.",
  ];
  result.ok = true;
  result.faltantes = [...new Set(faltantes)];
  return result;
}
