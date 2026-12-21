"use server";
import { CHALLENGES } from "@/lib/challenges";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { q, one } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { isStaff } from "@/lib/permissions";
import { isEnrolled } from "@/lib/content";
import { markClassViewed, markNotesRead, addStudyTime, awardXp, touchDay, evaluateBadges, issueLessonCertificate, issueCourseCertificate } from "@/lib/progress";
import { submitAttempt, type SubmitOutcome } from "@/lib/quiz";
import { XP } from "@/evaluaciones/gamification";
import { simulateWithBurn, type Circuit } from "@/simuladores/circuit";
import { solveOhm } from "@/simuladores/ohm";
import { seriesParallel } from "@/simuladores/network";
import { measureVoltage } from "@/simuladores/multimeter";

async function lessonAccess(lessonId: number) {
  const user = await requireUser();
  const l = await one<{ id: number; course_id: number; status: string; duration_min: number; slides: any[] }>(
    "SELECT l.id, m.course_id, l.status, l.duration_min, l.slides FROM lessons l JOIN modules m ON m.id=l.module_id WHERE l.id=$1", [lessonId]);
  if (!l) throw new Error("Lección no encontrada");
  if (!isStaff(user.role) && (l.status !== "published" || !(await isEnrolled(user.id, l.course_id)))) throw new Error("Sin acceso");
  return { user, l };
}

/** El alumno abre la clase: se fija el instante de inicio (base de la comprobación de visionado). */
export async function startClassAction(lessonId: number) {
  const { user } = await lessonAccess(lessonId);
  if (isStaff(user.role)) return;
  await q(`INSERT INTO lesson_progress(user_id,lesson_id,class_started_at) VALUES ($1,$2,now())
           ON CONFLICT (user_id,lesson_id) DO UPDATE SET class_started_at=COALESCE(lesson_progress.class_started_at, now()), last_seen_at=now()`, [user.id, lessonId]);
  await touchDay(user.id);
}

/**
 * La clase solo se da por vista si (a) se han recorrido TODAS las diapositivas y
 * (b) ha transcurrido al menos una fracción mínima de su duración desde que se abrió (MIN_CLASS_WATCH_RATIO, por defecto 0,5).
 * Es una comprobación de esfuerzo razonable; el control fuerte son la actividad y el examen corregidos en servidor.
 */
export async function finishClassAction(lessonId: number, visited: number[]): Promise<{ ok: boolean; message: string }> {
  const { user, l } = await lessonAccess(lessonId);
  if (isStaff(user.role)) return { ok: true, message: "Vista previa (no se registra)." };
  const total = Array.isArray(l.slides) ? l.slides.length : 0;
  const set = new Set((visited ?? []).filter((n) => Number.isInteger(n) && n >= 0 && n < Math.max(total, 1)));
  if (total && set.size < total) return { ok: false, message: "Aún no has recorrido todas las diapositivas." };
  const st = await one<{ class_started_at: string | null }>("SELECT class_started_at FROM lesson_progress WHERE user_id=$1 AND lesson_id=$2", [user.id, lessonId]);
  const ratio = Number(process.env.MIN_CLASS_WATCH_RATIO ?? "0.5");
  const narr = Array.isArray(l.slides) && l.slides.length ? l.slides.reduce((s: number, x: any) => s + (x.seconds ?? 0), 0) : l.duration_min * 60;
  const need = Math.max(0, narr * ratio);
  const elapsed = st?.class_started_at ? (Date.now() - new Date(st.class_started_at).getTime()) / 1000 : 0;
  if (elapsed < need) return { ok: false, message: `Dedica un poco más de tiempo a la clase (mínimo ${Math.ceil((need - elapsed) / 60)} min más).` };
  await markClassViewed(user.id, lessonId);
  revalidatePath("/campus", "layout");
  return { ok: true, message: "¡Clase completada! +" + XP.classViewed + " XP" };
}

export async function notesReadAction(lessonId: number) {
  const { user } = await lessonAccess(lessonId);
  if (isStaff(user.role)) return;
  await markNotesRead(user.id, lessonId);
  revalidatePath("/campus", "layout");
}

export async function heartbeatAction(lessonId: number, seconds: number) {
  const { user } = await lessonAccess(lessonId);
  if (isStaff(user.role)) return;
  await addStudyTime(user.id, lessonId, seconds);
}

const answersSchema = z.record(z.string(), z.union([z.number(), z.boolean(), z.string().max(40), z.array(z.number()), z.null()]));
export async function submitQuizAction(quizId: number, answers: unknown): Promise<SubmitOutcome> {
  const user = await requireUser();
  const parsed = answersSchema.safeParse(answers);
  if (!parsed.success) return { ok: false, error: "Respuestas inválidas." };
  const out = await submitAttempt(user, quizId, parsed.data as any);
  if (out.ok && !out.preview) revalidatePath("/campus", "layout");
  return out;
}

export async function issueCertificateAction(scope: "lesson" | "course", id: number): Promise<{ ok: boolean; code?: string; message?: string }> {
  const user = await requireUser();
  if (isStaff(user.role)) return { ok: false, message: "Los certificados se emiten a alumnos." };
  const code = scope === "lesson" ? await issueLessonCertificate(user.id, id) : await issueCourseCertificate(user.id, id);
  if (!code) return { ok: false, message: "Aún no cumples los requisitos verificables." };
  revalidatePath("/campus/certificados");
  return { ok: true, code };
}

// ------------------------------------------------------------------------------------------------
// Retos del laboratorio. La validación se hace en el servidor con los mismos motores de simulación:
// el cliente envía su montaje/respuesta, nunca un "he terminado".
// ------------------------------------------------------------------------------------------------


const circuitSchema = z.object({
  components: z.array(z.object({ id: z.string().max(12), kind: z.enum(["battery", "switch", "bulb", "resistor"]), value: z.number().min(0).max(1e6), watts: z.number().min(0.1).max(100).optional(), closed: z.boolean().optional() })).max(14),
  wires: z.array(z.object({ from: z.string().max(20), to: z.string().max(20) })).max(60),
});

export async function submitChallengeAction(id: string, payload: unknown): Promise<{ ok: boolean; message: string; xp?: number }> {
  const user = await requireUser();
  const ch = CHALLENGES.find((c) => c.id === id);
  if (!ch) return { ok: false, message: "Reto desconocido." };
  let pass = false; let msg = "";
  if (id === "cerrado" || id === "abierto" || id === "proteger") {
    const p = circuitSchema.safeParse((payload as any)?.circuit);
    if (!p.success) return { ok: false, message: "Montaje no válido." };
    const circ = p.data as Circuit;
    const { result } = simulateWithBurn(circ);
    const bulbs = circ.components.filter((c) => c.kind === "bulb");
    const sw = circ.components.filter((c) => c.kind === "switch");
    const batt = circ.components.filter((c) => c.kind === "battery");
    if (!bulbs.length || !batt.length) return { ok: false, message: "Necesitas al menos una batería y una bombilla." };
    const b = result.components[bulbs[0].id];
    if (id === "cerrado") { pass = !!sw.length && sw.every((s) => s.closed) && (b.brightness ?? 0) >= 0.6 && (b.brightness ?? 0) <= 1.25 && !b.burnt; msg = pass ? "¡Circuito cerrado y bombilla encendida!" : "La bombilla aún no luce con brillo normal: revisa conexiones, interruptor y tensión de la batería."; }
    if (id === "abierto") { pass = !!sw.length && sw.every((s) => !s.closed) && !result.closedLoop && (b.brightness ?? 0) < 0.01; msg = pass ? "Correcto: con el interruptor abierto no circula corriente." : "Conecta todo y deja el interruptor abierto: no debe circular corriente."; }
    if (id === "proteger") { const R = circ.components.some((c) => c.kind === "resistor"); const batt12 = batt.some((x) => x.value === 12); pass = R && batt12 && !b.burnt && (b.brightness ?? 0) >= 0.6 && (b.brightness ?? 0) <= 1.25; msg = pass ? "¡Bombilla protegida! La resistencia limita la corriente." : "Usa una batería de 12 V, una resistencia en serie y consigue un brillo entre 60 % y 125 % sin fundirla."; }
  } else if (id === "ohm") {
    const v = Number((payload as any)?.answer);
    const exp = solveOhm("I", { V: 12, R: 48 }).value!;
    pass = Number.isFinite(v) && Math.abs(v - exp) <= exp * 0.01; msg = pass ? "¡Correcto! I = V / R = 12 / 48 = 0,25 A." : "No es correcto. Recuerda I = V / R.";
  } else if (id === "paralelo") {
    const v = Number((payload as any)?.answer);
    const exp = seriesParallel("paralelo", 12, [{ id: "a", ohms: 100 }, { id: "b", ohms: 100 }]).equivalent;
    pass = Number.isFinite(v) && Math.abs(v - exp) <= exp * 0.01; msg = pass ? "¡Correcto! 1/Req = 1/100 + 1/100 → Req = 50 Ω." : "No es correcto. En paralelo: 1/Req = 1/R1 + 1/R2.";
  } else if (id === "polimetro") {
    const v = Number((payload as any)?.answer);
    const exp = measureVoltage("B", "C").value!;
    pass = Number.isFinite(v) && Math.abs(v - exp) <= exp * 0.02; msg = pass ? "¡Medida correcta!" : "Medida incorrecta: la tensión se mide en paralelo entre B y C.";
  }
  if (!pass) return { ok: false, message: msg };
  if (isStaff(user.role)) return { ok: true, message: msg + " (vista previa: no se registra)" };
  await q("INSERT INTO lab_challenges(user_id,challenge) VALUES ($1,$2) ON CONFLICT DO NOTHING", [user.id, id]);
  await touchDay(user.id);
  const fresh = await awardXp(user.id, "lab", `lab:${id}`, XP.labChallenge);
  await evaluateBadges(user.id);
  revalidatePath("/campus", "layout");
  return { ok: true, message: msg, xp: fresh ? XP.labChallenge : 0 };
}
