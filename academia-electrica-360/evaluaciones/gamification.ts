/** Puntos de experiencia, niveles, rachas e insignias. Funciones puras. */

export const XP = {
  classViewed: 20,
  notesRead: 10,
  activityPassed: 40,
  examPassed: 100,
  examPerfectBonus: 50,
  labChallenge: 30,
  lessonCompleted: 50,
} as const;

/** Umbral de XP acumulada para alcanzar cada nivel (índice 0 = nivel 1). */
export const LEVELS = [
  { level: 1, name: "Aprendiz", xp: 0 },
  { level: 2, name: "Electrón curioso", xp: 100 },
  { level: 3, name: "Conductor", xp: 250 },
  { level: 4, name: "Técnico en prácticas", xp: 500 },
  { level: 5, name: "Técnico", xp: 900 },
  { level: 6, name: "Técnico avanzado", xp: 1500 },
  { level: 7, name: "Maestro de circuitos", xp: 2500 },
];

export function levelFor(xp: number) {
  let cur = LEVELS[0];
  for (const l of LEVELS) if (xp >= l.xp) cur = l;
  const next = LEVELS.find((l) => l.xp > xp) ?? null;
  const span = next ? next.xp - cur.xp : 1;
  return { ...cur, next, progress: next ? (xp - cur.xp) / span : 1, xpToNext: next ? next.xp - xp : 0 };
}

export interface BadgeDef { code: string; title: string; description: string; icon: string }
export const BADGES: BadgeDef[] = [
  { code: "primer-paso", title: "Primer paso", description: "Has completado tu primera sesión de estudio.", icon: "spark" },
  { code: "chispa", title: "Chispa inicial", description: "Has recorrido tu primera clase hasta el final.", icon: "bolt" },
  { code: "experimentador", title: "Experimentador", description: "Has completado tu primer reto del laboratorio virtual.", icon: "flask" },
  { code: "ohm-master", title: "Maestro de Ohm", description: "Has resuelto el reto de la Ley de Ohm.", icon: "omega" },
  { code: "aprobado", title: "Examen superado", description: "Has aprobado tu primer examen.", icon: "check" },
  { code: "sobresaliente", title: "Sobresaliente", description: "Has obtenido un 90 % o más en un examen.", icon: "star" },
  { code: "leccion-completa", title: "Lección completada", description: "Has cumplido todos los criterios de una lección.", icon: "book" },
  { code: "racha-3", title: "Constancia · 3 días", description: "Has estudiado 3 días seguidos.", icon: "flame" },
  { code: "racha-7", title: "Constancia · 7 días", description: "Has estudiado 7 días seguidos.", icon: "flame" },
  { code: "laboratorista", title: "Laboratorista", description: "Has completado 4 retos del laboratorio.", icon: "flask" },
];
export const badgeByCode = (c: string) => BADGES.find((b) => b.code === c);

/** Racha actual: días consecutivos con actividad terminando hoy o ayer. `days` en formato YYYY-MM-DD. */
export function currentStreak(days: string[], today: string): number {
  const set = new Set(days);
  const d = new Date(today + "T00:00:00Z");
  const key = (x: Date) => x.toISOString().slice(0, 10);
  if (!set.has(key(d))) d.setUTCDate(d.getUTCDate() - 1); // la racha sigue viva si estudiaste ayer
  let n = 0;
  while (set.has(key(d))) { n++; d.setUTCDate(d.getUTCDate() - 1); }
  return n;
}

export interface BadgeContext {
  streak: number;
  classViewedCount: number;
  challengesDone: number;
  ohmChallengeDone: boolean;
  examsPassed: number;
  bestExamPercent: number;
  lessonsCompleted: number;
  activeDays: number;
}
export function earnedBadges(c: BadgeContext): string[] {
  const out: string[] = [];
  if (c.activeDays >= 1) out.push("primer-paso");
  if (c.classViewedCount >= 1) out.push("chispa");
  if (c.challengesDone >= 1) out.push("experimentador");
  if (c.ohmChallengeDone) out.push("ohm-master");
  if (c.examsPassed >= 1) out.push("aprobado");
  if (c.bestExamPercent >= 90) out.push("sobresaliente");
  if (c.lessonsCompleted >= 1) out.push("leccion-completa");
  if (c.streak >= 3) out.push("racha-3");
  if (c.streak >= 7) out.push("racha-7");
  if (c.challengesDone >= 4) out.push("laboratorista");
  return out;
}

/**
 * Criterios VERIFICABLES de finalización de lección (se evalúan en servidor):
 *  - clase recorrida hasta el final,
 *  - actividad aprobada,
 *  - examen aprobado (≥ nota de corte del examen).
 * Abrir la lección no cuenta.
 */
export interface LessonCriteria { classViewed: boolean; activityPassed: boolean; examPassed: boolean }
export const lessonComplete = (c: LessonCriteria) => c.classViewed && c.activityPassed && c.examPassed;

export interface CertificateInput {
  lessonsPublished: number;
  lessonsPending: number;       // lecciones del curso sin producir
  lessonsCompleted: number;
  finalExamPassed: boolean;
  finalExamExists: boolean;
}
/** Requisitos de certificado de CURSO: todo el temario producido y completado + examen final aprobado. */
export function courseCertificateStatus(i: CertificateInput) {
  const reasons: string[] = [];
  if (i.lessonsPending > 0) reasons.push(`Quedan ${i.lessonsPending} lecciones del curso pendientes de producción.`);
  if (i.lessonsCompleted < i.lessonsPublished) reasons.push(`Has completado ${i.lessonsCompleted} de ${i.lessonsPublished} lecciones publicadas.`);
  if (!i.finalExamExists) reasons.push("El examen final del curso aún no está publicado.");
  else if (!i.finalExamPassed) reasons.push("Debes aprobar el examen final del curso.");
  return { eligible: reasons.length === 0, reasons };
}
