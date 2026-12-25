// Los siete elementos de un prompt de vídeo y las opciones del constructor.
export const ELEMENTS = [
  { id: "sujeto", label: "Sujeto", help: "Quién o qué protagoniza el clip." },
  { id: "accion", label: "Acción", help: "Qué hace el sujeto (una sola acción principal)." },
  { id: "escenario", label: "Escenario", help: "Dónde ocurre la escena." },
  { id: "camara", label: "Cámara", help: "Tipo de plano y cómo se mueve la cámara." },
  { id: "luz", label: "Luz", help: "Qué luz hay: hora del día, color, dirección." },
  { id: "estilo", label: "Estilo", help: "El aspecto visual: realista, acuarela, animación…" },
  { id: "sonido", label: "Sonido", help: "Música, ambiente o voces que acompañan." },
] as const;
export type ElementId = (typeof ELEMENTS)[number]["id"];

export const BUILDER_OPTIONS = {
  sujeto: [
    { v: "gato", t: "un gato naranja con collar azul" },
    { v: "robot", t: "un pequeño robot de latón" },
    { v: "zorro", t: "un zorro de peluche" },
    { v: "astronauta", t: "una astronauta con casco de cristal" },
    { v: "dragon", t: "un dragón diminuto de color verde" },
  ],
  accion: [
    { v: "caminar", t: "camina despacio" },
    { v: "saltar", t: "salta de alegría" },
    { v: "bailar", t: "baila girando sobre sí mismo" },
    { v: "volar", t: "flota y se eleva suavemente" },
    { v: "dormir", t: "duerme tranquilamente" },
  ],
  escenario: [
    { v: "playa", t: "en una playa vacía" },
    { v: "bosque", t: "en un bosque con niebla" },
    { v: "ciudad", t: "en una calle de ciudad mojada por la lluvia" },
    { v: "desierto", t: "en un desierto de dunas" },
    { v: "espacio", t: "en una estación espacial" },
  ],
  luz: [
    { v: "amanecer", t: "con luz dorada de amanecer" },
    { v: "mediodia", t: "con luz dura de mediodía" },
    { v: "atardecer", t: "con luz naranja de atardecer" },
    { v: "noche", t: "de noche, con luces de neón" },
    { v: "contraluz", t: "a contraluz, con el sol detrás" },
  ],
  plano: [
    { v: "general", t: "plano general" },
    { v: "medio", t: "plano medio" },
    { v: "primer", t: "primer plano" },
  ],
  movimiento: [
    { v: "fijo", t: "cámara fija sobre trípode" },
    { v: "travelling", t: "travelling lateral lento" },
    { v: "panoramica", t: "panorámica suave de izquierda a derecha" },
    { v: "zoom", t: "zoom lento hacia el sujeto" },
    { v: "mano", t: "cámara en mano con ligero temblor" },
  ],
  estilo: [
    { v: "realista", t: "estilo realista de cine" },
    { v: "animacion3d", t: "estilo de animación 3D" },
    { v: "acuarela", t: "estilo de acuarela" },
    { v: "vhs", t: "estilo retro de cinta VHS" },
    { v: "bn", t: "blanco y negro de película clásica" },
  ],
  sonido: [
    { v: "musica", t: "con música suave de piano" },
    { v: "ambiente", t: "con sonido ambiente y viento" },
    { v: "voz", t: "con una voz que susurra una frase corta" },
    { v: "silencio", t: "casi en silencio, solo pasos lejanos" },
  ],
} as const;
export type BuilderKey = keyof typeof BUILDER_OPTIONS;
export type BuilderChoice = Partial<Record<BuilderKey, string>>;

export function buildPrompt(c: BuilderChoice): string {
  const t = (k: BuilderKey) => BUILDER_OPTIONS[k].find((o) => o.v === c[k])?.t;
  const parts: string[] = [];
  const subj = t("sujeto"), act = t("accion"), sc = t("escenario");
  if (subj || act) parts.push(capitalize([subj, act].filter(Boolean).join(" ")));
  if (sc) parts.push(sc);
  const cam = [t("plano"), t("movimiento")].filter(Boolean).join(", ");
  const rest = [cam, t("luz"), t("estilo"), t("sonido")].filter(Boolean);
  let out = parts.join(" ");
  if (rest.length) out += (out ? ". " : "") + capitalize(rest.join(". ").replace(/\.\s+(\w)/g, (_m, a) => ". " + a.toUpperCase()));
  return out && !out.endsWith(".") ? out + "." : out;
}

export function missingFromBuilder(c: BuilderChoice): string[] {
  const miss: string[] = [];
  if (!c.sujeto) miss.push("Sujeto");
  if (!c.accion) miss.push("Acción");
  if (!c.escenario) miss.push("Escenario");
  if (!c.plano && !c.movimiento) miss.push("Cámara");
  else if (!c.plano) miss.push("Cámara (plano)");
  else if (!c.movimiento) miss.push("Cámara (movimiento)");
  if (!c.luz) miss.push("Luz");
  if (!c.estilo) miss.push("Estilo");
  if (!c.sonido) miss.push("Sonido");
  return miss;
}

export function isBuilderComplete(c: BuilderChoice): boolean {
  return (Object.keys(BUILDER_OPTIONS) as BuilderKey[]).every((k) => BUILDER_OPTIONS[k].some((o) => o.v === c[k]));
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
