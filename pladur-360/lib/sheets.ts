/** Ficha de sistema constructivo: TODOS los parámetros técnicos deben proceder de documentación verificable del fabricante. */
export interface SystemSheetParams {
  descripcion: string;
  placa: { anchoMm: number | null; altoMm: number | null; espesorMm: number | null; tipo: string };
  perfileria: {
    separacionMontantesMm: number | null;
    longitudMontanteMm: number | null;
    longitudCanalMm: number | null;
    montantesExtraPorHueco: number | null;
  };
  fijacion: { separacionTornillosCapa1Mm: number | null; separacionTornillosCapa2Mm: number | null };
  aislamiento: { incluido: boolean; anchoPanelMm: number | null; largoPanelMm: number | null; espesorMm: number | null };
  juntas: { consumoPastaKgPorM: number | null; consumoCintaMPorMJunta: number | null };
  capasMax: number;
  notas: string[];
}

export interface SystemSheet {
  id: number; slug: string; name: string; kind: string; verified: boolean; source_doc: string | null; params: SystemSheetParams;
}

const DEMO_NOTE =
  "FICHA DE DEMOSTRACIÓN DIDÁCTICA: los valores se han introducido solo para poder probar el laboratorio. No proceden de documentación de ningún fabricante y NO deben usarse en obra.";

const base = (): SystemSheetParams => ({
  descripcion: "",
  placa: { anchoMm: 1200, altoMm: 2500, espesorMm: null, tipo: "Placa de yeso laminado estándar (genérica)" },
  perfileria: { separacionMontantesMm: 600, longitudMontanteMm: 3000, longitudCanalMm: 3000, montantesExtraPorHueco: 2 },
  fijacion: { separacionTornillosCapa1Mm: 300, separacionTornillosCapa2Mm: 300 },
  aislamiento: { incluido: true, anchoPanelMm: 600, largoPanelMm: 1200, espesorMm: null },
  juntas: { consumoPastaKgPorM: null, consumoCintaMPorMJunta: 1 },
  capasMax: 2,
  notas: [DEMO_NOTE],
});

export const DEMO_SHEETS: Array<{ slug: string; name: string; kind: string; params: SystemSheetParams }> = [
  {
    slug: "demo-tabique-1x1",
    name: "DEMO · Tabique sencillo: 1 placa por cara",
    kind: "tabique",
    params: { ...base(), capasMax: 1, descripcion: "Tabique con estructura metálica, aislamiento y una capa de placa por cada cara." },
  },
  {
    slug: "demo-tabique-2x2",
    name: "DEMO · Tabique doble: 2 placas por cara",
    kind: "tabique",
    params: { ...base(), capasMax: 2, descripcion: "Tabique con estructura metálica, aislamiento y hasta dos capas de placa por cada cara." },
  },
  {
    slug: "demo-sin-documentar",
    name: "DEMO · Ficha incompleta (ejemplo de datos sin documentar)",
    kind: "tabique",
    params: {
      ...base(),
      descripcion: "Ejemplo de ficha con parámetros pendientes: la calculadora debe negarse a inventarlos.",
      perfileria: { separacionMontantesMm: null, longitudMontanteMm: 3000, longitudCanalMm: 3000, montantesExtraPorHueco: null },
      fijacion: { separacionTornillosCapa1Mm: null, separacionTornillosCapa2Mm: null },
    },
  },
];
