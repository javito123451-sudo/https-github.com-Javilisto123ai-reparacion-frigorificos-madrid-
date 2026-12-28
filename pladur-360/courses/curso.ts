import type { ModuleDef } from "./types";
import { m1l1 } from "./m1l1";
import { m1l2, m1l3, m1l4, m1l5, m1FinalExam } from "./m1rest";
import { m4l1, m4l2, m4l3, m4l4, m4l5, m4l6, m4FinalExam } from "./m4";
import { m3l1, m3l2, m3l3, m3l4, m3l5, m3l6, m3l7, m3l8, m3l9, m3FinalExam } from "./m3";
import { m2l1, m2l2, m2l3, m2l4, m2l5, m2l6, m2l7, m2l8, m2FinalExam } from "./m2";

const slugify = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const titles = (arr: string[]) => arr.map((title) => ({ slug: slugify(title), title }));

export const COURSE = {
  slug: "pladur-desde-cero",
  title: "PLADUR desde cero",
  subtitle: "Aprende a construir. Domina cada detalle.",
  description:
    "Curso inicial de sistemas de placa de yeso laminado para personas sin experiencia: desde qué es un sistema PYL hasta presupuestar tu primer trabajo. Incluye animaciones 3D, laboratorio virtual, calculadora de materiales y evaluaciones.",
  priceEur: 39,
};

export const MODULES: ModuleDef[] = [
  {
    slug: "introduccion-al-sistema-pyl", title: "Introducción al sistema PYL",
    summary: "Qué es la placa de yeso laminado, cómo funciona un tabique, tipos de placa, componentes y seguridad.",
    status: "disponible", lessons: [m1l1, m1l2, m1l3, m1l4, m1l5], finalExam: m1FinalExam,
  },
  { slug: "herramientas-y-materiales", title: "Herramientas y materiales", summary: "Herramientas manuales y eléctricas, atornilladoras, corte, niveles y láser, tornillería y pastas.", status: "disponible",
    lessons: [m2l1, m2l2, m2l3, m2l4, m2l5, m2l6, m2l7, m2l8], finalExam: m2FinalExam },
  { slug: "construccion-de-tabiques", title: "Construcción de tabiques", summary: "Replanteo, mediciones, estructura, huecos, refuerzos, aislamiento, placas y remates.", status: "disponible",
    lessons: [m3l1, m3l2, m3l3, m3l4, m3l5, m3l6, m3l7, m3l8, m3l9], finalExam: m3FinalExam },
  { slug: "trasdosados", title: "Trasdosados", summary: "Trasdosado directo y autoportante, paredes irregulares, aislamiento térmico y acústico, encuentros.", status: "disponible",
    lessons: [m4l1, m4l2, m4l3, m4l4, m4l5, m4l6], finalExam: m4FinalExam },
  { slug: "techos-y-estructuras", title: "Techos y estructuras", summary: "Techos continuos, perfilería, cuelgues, nivelación, foseados, cortineros e iluminación.", status: "proximamente",
    lessons: titles(["Techos continuos", "Perfilería", "Cuelgues", "Nivelación", "Techos a diferentes alturas", "Foseados", "Cortineros", "Iluminación integrada"]) },
  { slug: "acabados", title: "Acabados", summary: "Cintas, pastas, esquineros, aplicación, lijado, defectos habituales y preparación para pintura.", status: "proximamente",
    lessons: titles(["Cintas de juntas", "Pastas", "Esquineros", "Aplicación de pasta", "Lijado", "Defectos habituales", "Preparación para pintura"]) },
  { slug: "trabajos-especiales", title: "Trabajos especiales", summary: "Humedad, fuego, acústica, formas curvas, nichos, estanterías, cargas, baños y cocinas.", status: "proximamente",
    lessons: titles(["Placas con prestaciones frente a humedad", "Sistemas resistentes al fuego", "Soluciones acústicas", "Formas curvas", "Nichos", "Estanterías", "Refuerzos para cargas", "Baños y cocinas"]) },
  { slug: "profesionalizacion", title: "Profesionalización", summary: "Mediciones, cálculo de materiales, despiece, presupuestos, rendimientos, organización, costes y proyecto final.", status: "proximamente",
    lessons: titles(["Mediciones", "Cálculo de materiales", "Despiece de placas", "Presupuestos", "Rendimientos", "Organización de obra", "Costes", "Beneficios", "Proyecto final"]) },
];

/** Tema de repaso → posición de la lección del módulo 1 donde se explica (para recomendar repaso). */
export const TOPIC_LESSON: Record<string, number> = {
  "que-es-pyl": 1, placa: 1, perfileria: 1, aislamiento: 1, familias: 1, capas: 1, calculo: 1, "sistema-tecnico": 1, componentes: 4,
  funcionamiento: 2, fases: 2, fijaciones: 4, juntas: 4, norma: 3, humedad: 3, identificacion: 3, "tipos-placas": 3, bordes: 3,
  altura: 5, polvo: 5, manipulacion: 5, epi: 5, preparacion: 5,
  // Módulo 2 (los temas son exclusivos de ese módulo para no mezclar recomendaciones)
  "herramientas-manuales": 1, "herramientas-electricas": 2, "seguridad-herramientas": 2, atornilladoras: 3, "tijeras-de-chapa": 4, cuteres: 5,
  "niveles-y-laser": 6, "tornillos-y-anclajes": 7, "pastas-y-cintas": 8,
  // Módulo 4
  "trasdosado-directo": 1, "trasdosado-autoportante": 2, "paredes-irregulares": 3, "aislamiento-termico": 4, "aislamiento-acustico": 5, "encuentros-trasdosado": 6,
  // Módulo 3
  replanteo: 1, mediciones: 2, "canales-y-montantes": 3, "estructura-metalica": 4, "huecos-de-puertas": 5, refuerzos: 6, "aislamiento-tabique": 7, "colocacion-de-placas": 8, remates: 9,
};

/** Súbelo cuando cambie el contenido del curso: el arranque de despliegue (scripts/bootstrap.ts) resiembra una sola vez por versión. Ojo: pisa las ediciones hechas desde el panel admin. */
export const CONTENT_VERSION = "2026-12-28-m4";
