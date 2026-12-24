import { one, query } from "./db";

export const POINTS = { animacion: 10, lectura: 5, actividad: 15, leccion: 20, simulador: 10, calculadora: 10, examenAprobado: 30, examenPerfecto: 20, examenFinal: 100 };

export const LEVELS = [
  { n: 1, name: "Aprendiz", min: 0 },
  { n: 2, name: "Ayudante", min: 60 },
  { n: 3, name: "Oficial de 2.ª", min: 150 },
  { n: 4, name: "Oficial de 1.ª", min: 300 },
  { n: 5, name: "Encargado", min: 500 },
];

export const BADGES: Record<string, { name: string; desc: string }> = {
  primera_leccion: { name: "Primera lección", desc: "Completa tu primera lección." },
  ojo_tecnico: { name: "Ojo técnico", desc: "Ve la animación 3D completa del tabique." },
  manos_a_la_obra: { name: "Manos a la obra", desc: "Monta un tabique en el laboratorio virtual." },
  calculista: { name: "Calculista", desc: "Usa la calculadora de materiales." },
  examen_perfecto: { name: "Examen perfecto", desc: "Saca 100 % en un examen." },
  modulo_1: { name: "Módulo 1 superado", desc: "Aprueba el examen final del módulo 1." },
};

export function levelFor(points: number) {
  let cur = LEVELS[0];
  for (const l of LEVELS) if (points >= l.min) cur = l;
  const next = LEVELS.find((l) => l.min > points) ?? null;
  return { ...cur, next, toNext: next ? next.min - points : 0 };
}

export async function award(userId: number, key: string, label: string, pts: number): Promise<boolean> {
  const r = await one(
    "INSERT INTO points_ledger(user_id,reason_key,label,points) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING RETURNING id",
    [userId, key, label, pts]
  );
  return !!r;
}

export async function giveBadge(userId: number, key: string): Promise<boolean> {
  const r = await one("INSERT INTO badges_earned(user_id,badge_key) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING badge_key", [userId, key]);
  return !!r;
}

export async function totalPoints(userId: number): Promise<number> {
  const r = await one<{ s: string }>("SELECT COALESCE(SUM(points),0) s FROM points_ledger WHERE user_id=$1", [userId]);
  return Number(r?.s ?? 0);
}

export async function gamificationState(userId: number) {
  const points = await totalPoints(userId);
  const badges = await query<{ badge_key: string; earned_at: string }>("SELECT badge_key,earned_at FROM badges_earned WHERE user_id=$1", [userId]);
  const ledger = await query<{ label: string; points: number; created_at: string }>(
    "SELECT label,points,created_at FROM points_ledger WHERE user_id=$1 ORDER BY created_at DESC LIMIT 15", [userId]);
  const done = await one<{ c: string }>("SELECT count(*) c FROM lesson_progress WHERE user_id=$1 AND completed", [userId]);
  const best = await one<{ m: string | null }>("SELECT max(score_pct) m FROM quiz_attempts WHERE user_id=$1", [userId]);
  const labs = await query<{ tool: string }>("SELECT DISTINCT tool FROM lab_events WHERE user_id=$1", [userId]);
  const toolSet = new Set(labs.map((l) => l.tool));
  const earned = new Set(badges.map((b) => b.badge_key));
  const challenges = [
    { key: "reto_leccion", title: "Completa tu primera lección", done: Number(done?.c ?? 0) >= 1 },
    { key: "reto_montaje", title: "Monta un tabique completo en el laboratorio", done: toolSet.has("montaje_completo") },
    { key: "reto_calculo", title: "Calcula los materiales de una pared", done: toolSet.has("calculadora") },
    { key: "reto_perfecto", title: "Consigue 100 % en un examen", done: Number(best?.m ?? 0) >= 100 },
    { key: "reto_modulo", title: "Aprueba el examen final del módulo 1", done: earned.has("modulo_1") },
  ];
  return {
    points, level: levelFor(points), ledger,
    badges: Object.entries(BADGES).map(([key, b]) => ({ key, ...b, earned: earned.has(key), earned_at: badges.find((x) => x.badge_key === key)?.earned_at ?? null })),
    challenges,
  };
}
