import { z } from "zod";
import { api, body, fail, json } from "@/lib/http";
import { createSession, hashPassword, verifyPassword } from "@/lib/auth";
import { one, query } from "@/lib/db";

const schema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  currentPassword: z.string().max(128).optional(),
  newPassword: z.string().min(10).max(128).refine((p) => /[A-Za-z]/.test(p) && /\d/.test(p), "Debe incluir letras y números").optional(),
});

export const PATCH = api("auth", async (req, { user }) => {
  const d = await body(req, schema);
  if (d.name) await query("UPDATE users SET name=$1 WHERE id=$2", [d.name, user!.id]);
  if (d.newPassword) {
    const row = await one<{ password_hash: string }>("SELECT password_hash FROM users WHERE id=$1", [user!.id]);
    if (!d.currentPassword || !(await verifyPassword(d.currentPassword, row!.password_hash))) return fail("La contraseña actual no es correcta.", 403);
    const r = await one<{ token_version: number }>("UPDATE users SET password_hash=$1, token_version=token_version+1 WHERE id=$2 RETURNING token_version", [await hashPassword(d.newPassword), user!.id]);
    await createSession(user!.id, r!.token_version); // invalida otras sesiones
  }
  return json({ ok: true });
});
