"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { q, one } from "@/lib/db";
import { createSession, destroySession, hashPassword, verifyPassword, loginBlocked, recordLogin, passwordProblem, requireUser } from "@/lib/auth";
import { requestPasswordReset, consumeResetToken } from "@/lib/password-reset";
import { applyPendingPurchases } from "@/lib/hotmart/process";
import { audit } from "@/lib/audit";
import { AVATARS } from "@/components/ui";

export interface FormState { error?: string; ok?: string }

const email = z.string().trim().toLowerCase().email("Introduce un correo válido.").max(160);

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  const p = z.object({ email, password: z.string().min(1, "Introduce tu contraseña.").max(200) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  if (await loginBlocked(p.data.email)) return { error: "Demasiados intentos fallidos. Espera 15 minutos e inténtalo de nuevo." };
  const u = await one<{ id: number; password_hash: string; role: string; active: boolean }>("SELECT id,password_hash,role,active FROM users WHERE email=$1", [p.data.email]);
  // Se compara siempre un hash para no revelar si el correo existe por tiempos de respuesta
  const ok = u ? await verifyPassword(p.data.password, u.password_hash) : (await verifyPassword(p.data.password, "$2b$11$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidi"), false);
  await recordLogin(p.data.email, !!(u && ok && u.active));
  if (!u || !ok || !u.active) return { error: "Correo o contraseña incorrectos." };
  await createSession(u.id);
  await audit(u.id, "auth.login");
  redirect(u.role === "alumno" ? "/campus" : "/admin");
}

export async function registerAction(_: FormState, fd: FormData): Promise<FormState> {
  const p = z.object({
    name: z.string().trim().min(2, "Escribe tu nombre.").max(80),
    email, password: z.string().max(200),
    level: z.enum(["principiante", "intermedio", "profesional"]),
    terms: z.literal("on", { message: "Debes aceptar la política de privacidad y las condiciones." }),
  }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const prob = passwordProblem(p.data.password);
  if (prob) return { error: prob };
  if (await one("SELECT 1 FROM users WHERE email=$1", [p.data.email])) return { error: "Ya existe una cuenta con ese correo. Inicia sesión." };
  const r = await one<{ id: number }>("INSERT INTO users(email,name,password_hash,role,level) VALUES ($1,$2,$3,'alumno',$4) RETURNING id", [p.data.email, p.data.name, await hashPassword(p.data.password), p.data.level]);
  const uid = r!.id;
  await applyPendingPurchases(uid, p.data.email);
  if (process.env.AUTO_ENROLL_DEMO === "true") {
    await q("INSERT INTO enrollments(user_id,course_id,source) SELECT $1,id,'demo' FROM courses WHERE slug='electricidad-desde-cero' ON CONFLICT DO NOTHING", [uid]);
  }
  await createSession(uid);
  await audit(uid, "auth.register");
  redirect("/campus?bienvenida=1");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

export async function updateProfileAction(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requireUser();
  const p = z.object({ name: z.string().trim().min(2).max(80), level: z.enum(["principiante", "intermedio", "profesional"]), avatar: z.enum(AVATARS as [string, ...string[]]) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Revisa los datos del perfil." };
  await q("UPDATE users SET name=$2, level=$3, avatar=$4 WHERE id=$1", [u.id, p.data.name, p.data.level, p.data.avatar]);
  return { ok: "Perfil actualizado." };
}

export async function changePasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requireUser();
  const p = z.object({ current: z.string().max(200), next: z.string().max(200) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Datos inválidos." };
  const row = await one<{ password_hash: string }>("SELECT password_hash FROM users WHERE id=$1", [u.id]);
  if (!row || !(await verifyPassword(p.data.current, row.password_hash))) return { error: "La contraseña actual no es correcta." };
  const prob = passwordProblem(p.data.next);
  if (prob) return { error: prob };
  await q("UPDATE users SET password_hash=$2 WHERE id=$1", [u.id, await hashPassword(p.data.next)]);
  await q("DELETE FROM sessions WHERE user_id=$1", [u.id]); // cierra todas las sesiones
  await audit(u.id, "auth.password_change");
  redirect("/login?cambio=1");
}

/** Respuesta idéntica exista o no la cuenta (no se revela qué correos están registrados). */
export async function requestResetAction(_: FormState, fd: FormData): Promise<FormState> {
  const p = z.object({ email }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  await requestPasswordReset(p.data.email);
  return { ok: "Si existe una cuenta con ese correo, te hemos enviado un enlace para crear una nueva contraseña. Revisa también la carpeta de spam. El enlace caduca en 60 minutos." };
}

export async function resetPasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  const p = z.object({ token: z.string().max(100), password: z.string().max(200), confirm: z.string().max(200) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Datos inválidos." };
  if (p.data.password !== p.data.confirm) return { error: "Las contraseñas no coinciden." };
  const r = await consumeResetToken(p.data.token, p.data.password);
  if (!r.ok) return { error: r.error };
  redirect("/login?cambio=1");
}
