import bcrypt from "bcryptjs";
import { api, body, str, bad } from "@/lib/api";
import { q1 } from "@/lib/db";
import { createSession } from "@/lib/session";

// Hash ficticio para igualar el tiempo de respuesta cuando el correo no existe
const DUMMY = "$2b$10$CwTycUXWue0Thq9StjUM0uJ8.6bq8r3Dk6l1r1m3Qe0g0o0g0o0g0";
const fails = new Map<string, { n: number; t: number }>();

export const POST = api({ auth: false }, async (req) => {
  const b = await body(req);
  const email = str(b.email, "Correo", 200).toLowerCase();
  const password = str(b.password, "Contraseña", 200);
  const f = fails.get(email);
  if (f && f.n >= 8 && Date.now() - f.t < 10 * 60_000) throw bad("Demasiados intentos. Espera unos minutos.", 429);
  const u = await q1<{ id: number; password_hash: string }>("SELECT id, password_hash FROM users WHERE email=$1", [email]);
  const ok = await bcrypt.compare(password, u?.password_hash ?? DUMMY);
  if (!u || !ok) {
    fails.set(email, { n: (f?.n ?? 0) + 1, t: Date.now() });
    throw bad("Correo o contraseña incorrectos", 401);
  }
  fails.delete(email);
  await createSession(u.id);
  return { ok: true };
});
