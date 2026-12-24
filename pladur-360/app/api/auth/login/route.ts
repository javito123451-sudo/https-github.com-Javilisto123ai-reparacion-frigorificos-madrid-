import { z } from "zod";
import { api, body, fail, json } from "@/lib/http";
import { audit, createSession, rateLimit, verifyPassword } from "@/lib/auth";
import { one, query } from "@/lib/db";

const schema = z.object({ email: z.string().trim().toLowerCase().email().max(160), password: z.string().min(1).max(128) });
const DUMMY = "$2b$12$C6UzMDM.H6dfI/f/IKcEeO7p3zWZ8y0YvCzC3qS0y3fR1m1Z7s0lG";

export const POST = api("public", async (req) => {
  const d = await body(req, schema);
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (!(await rateLimit(`login:${ip}:${d.email}`, 8, 600))) return fail("Demasiados intentos. Espera unos minutos.", 429);
  const u = await one<{ id: number; password_hash: string; active: boolean; token_version: number; locked_until: string | null }>(
    "SELECT id,password_hash,active,token_version,locked_until FROM users WHERE email=$1", [d.email]);
  const ok = await verifyPassword(d.password, u?.password_hash ?? DUMMY);
  if (!u || !ok || !u.active) {
    if (u) await query("UPDATE users SET failed_logins=failed_logins+1 WHERE id=$1", [u.id]);
    return fail("Correo o contraseña incorrectos.", 401);
  }
  await query("UPDATE users SET failed_logins=0 WHERE id=$1", [u.id]);
  await query("UPDATE enrollments SET user_id=$1 WHERE lower(email)=lower($2) AND user_id IS NULL", [u.id, d.email]);
  await createSession(u.id, u.token_version);
  await audit(u.id, "login");
  return json({ ok: true });
});
