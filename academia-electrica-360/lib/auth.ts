import "server-only";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { q, one } from "./db";
import { audit } from "./audit";
import { can, type Permission, type Role } from "./permissions";

export const COOKIE = "ae360_session";
const SESSION_DAYS = 7;

export interface SessionUser {
  id: number; email: string; name: string; role: Role; level: string; avatar: string; created_at: string;
}

const sha = (s: string) => crypto.createHash("sha256").update(s).digest("hex");
export const hashPassword = (p: string) => bcrypt.hash(p, 11);
export const verifyPassword = (p: string, h: string) => bcrypt.compare(p, h);

export function passwordProblem(p: string): string | null {
  if (p.length < 10) return "La contraseña debe tener al menos 10 caracteres.";
  if (!/[A-Za-z]/.test(p) || !/\d/.test(p)) return "Debe combinar letras y números.";
  if (p.length > 100) return "La contraseña es demasiado larga.";
  return null;
}

const secureCookie = () => (process.env.APP_URL ?? "").startsWith("https://");

export async function createSession(userId: number) {
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_DAYS * 864e5);
  await q("INSERT INTO sessions(user_id, token_hash, expires_at) VALUES ($1,$2,$3)", [userId, sha(token), expires]);
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: secureCookie(), path: "/", expires });
  // limpieza oportunista de sesiones caducadas
  await q("DELETE FROM sessions WHERE expires_at < now()");
}

export async function destroySession() {
  const jar = await cookies();
  const t = jar.get(COOKIE)?.value;
  if (t) await q("DELETE FROM sessions WHERE token_hash=$1", [sha(t)]);
  jar.delete(COOKIE);
}

export const getUser = cache(async (): Promise<SessionUser | null> => {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  return one<SessionUser>(
    `SELECT u.id,u.email,u.name,u.role,u.level,u.avatar,u.created_at FROM sessions s JOIN users u ON u.id=s.user_id
     WHERE s.token_hash=$1 AND s.expires_at>now() AND u.active`, [sha(t)]);
});

export async function requireUser(): Promise<SessionUser> {
  const u = await getUser();
  if (!u) redirect("/login");
  return u;
}

/** Exige un permiso. Si falta, redirige: el control de acceso vive SIEMPRE en el servidor. */
export async function requirePermission(perm: Permission): Promise<SessionUser> {
  const u = await requireUser();
  if (!can(u.role, perm)) redirect("/campus?denegado=1");
  return u;
}

/** Límite de intentos de acceso: 6 fallos en 15 minutos por correo. */
export async function loginBlocked(email: string): Promise<boolean> {
  const r = await one<{ n: number }>("SELECT count(*)::int AS n FROM login_attempts WHERE email=$1 AND NOT ok AND created_at > now() - interval '15 minutes'", [email]);
  return (r?.n ?? 0) >= 6;
}
export async function recordLogin(email: string, ok: boolean) {
  await q("INSERT INTO login_attempts(email, ok) VALUES ($1,$2)", [email, ok]);
  if (ok) await q("DELETE FROM login_attempts WHERE email=$1 AND NOT ok", [email]);
}

export async function logSecurity(userId: number | null, action: string, meta: Record<string, unknown> = {}) {
  await audit(userId, action, undefined, meta);
}
