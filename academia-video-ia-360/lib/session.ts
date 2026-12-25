import { cookies, headers } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { q1 } from "./db";

export type Role = "admin" | "teacher" | "student";
export interface SessionUser { id: number; email: string; name: string; role: Role }

const COOKIE = "avia_session";
const MAX_AGE = 60 * 60 * 24 * 14;

function key() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET debe tener al menos 32 caracteres");
  return new TextEncoder().encode(s);
}

export async function createSession(userId: number) {
  const token = await new SignJWT({}).setProtectedHeader({ alg: "HS256" }).setSubject(String(userId)).setIssuedAt().setExpirationTime(`${MAX_AGE}s`).sign(key());
  const jar = await cookies();
  jar.set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: MAX_AGE });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

/** Usuario actual. El rol se lee SIEMPRE de la base de datos, nunca del token. */
export async function getUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    const id = Number(payload.sub);
    if (!Number.isInteger(id)) return null;
    return await q1<SessionUser>("SELECT id, email, name, role FROM users WHERE id=$1", [id]);
  } catch {
    return null;
  }
}

/** Defensa CSRF adicional: si hay cabecera Origin, debe coincidir con el host. */
export async function sameOrigin(): Promise<boolean> {
  const h = await headers();
  const origin = h.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === (h.get("x-forwarded-host") ?? h.get("host"));
  } catch {
    return false;
  }
}
