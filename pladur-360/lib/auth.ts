import { hashPassword as _h, verifyPassword as _v } from "./auth-hash";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { one, query } from "./db";

export type Role = "administrador" | "profesor" | "alumno";
export interface SessionUser { id: number; email: string; name: string; role: Role }

const COOKIE = "p360_session";
const MAX_AGE = 60 * 60 * 24 * 7;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET ausente o demasiado corto (mínimo 32 caracteres)");
  return new TextEncoder().encode(s);
}

export const hashPassword = _h;
export const verifyPassword = _v;

export async function createSession(userId: number, tokenVersion: number) {
  const token = await new SignJWT({ uid: userId, tv: tokenVersion })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "1",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function getUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    const row = await one<{ id: number; email: string; name: string; role: Role; active: boolean; token_version: number }>(
      "SELECT id,email,name,role,active,token_version FROM users WHERE id=$1",
      [payload.uid]
    );
    if (!row || !row.active || row.token_version !== payload.tv) return null;
    return { id: row.id, email: row.email, name: row.name, role: row.role };
  } catch {
    return null;
  }
}

/** Para páginas (server components): redirige si no hay sesión o rol. */
export async function requirePageUser(roles?: Role[]): Promise<SessionUser> {
  const u = await getUser();
  if (!u) redirect("/login");
  if (roles && !roles.includes(u.role)) redirect("/campus?error=permiso");
  return u;
}

export const STAFF: Role[] = ["administrador", "profesor"];

/** Acceso al curso: matrícula activa, o personal docente. */
export async function hasCourseAccess(user: SessionUser, courseId: number): Promise<boolean> {
  if (STAFF.includes(user.role)) return true;
  const e = await one(
    "SELECT 1 FROM enrollments WHERE course_id=$1 AND status='activa' AND (user_id=$2 OR lower(email)=lower($3))",
    [courseId, user.id, user.email]
  );
  return !!e;
}

export async function audit(userId: number | null, action: string, detail: object = {}) {
  await query("INSERT INTO audit_log(user_id,action,detail) VALUES($1,$2,$3)", [userId, action, JSON.stringify(detail)]);
}

/** Limitador de intentos persistente (ventana fija) para login/registro. */
export async function rateLimit(key: string, max: number, windowSec: number): Promise<boolean> {
  const r = await one<{ hits: number }>(
    `INSERT INTO rate_limits(key,hits,window_start) VALUES($1,1,now())
     ON CONFLICT (key) DO UPDATE SET
       hits = CASE WHEN rate_limits.window_start < now() - ($2 || ' seconds')::interval THEN 1 ELSE rate_limits.hits + 1 END,
       window_start = CASE WHEN rate_limits.window_start < now() - ($2 || ' seconds')::interval THEN now() ELSE rate_limits.window_start END
     RETURNING hits`,
    [key, String(windowSec)]
  );
  return (r?.hits ?? 1) <= max;
}
