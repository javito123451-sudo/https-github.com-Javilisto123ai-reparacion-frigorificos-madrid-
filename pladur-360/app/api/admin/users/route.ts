import { z } from "zod";
import { api, body, fail, json } from "@/lib/http";
import { audit, hashPassword } from "@/lib/auth";
import { one } from "@/lib/db";
const schema = z.object({ name: z.string().trim().min(2).max(80), email: z.string().trim().toLowerCase().email(),
  password: z.string().min(10).max(128).refine((p) => /[A-Za-z]/.test(p) && /\d/.test(p), "Debe incluir letras y números"), role: z.enum(["administrador", "profesor", "alumno"]) });
export const POST = api(["administrador"], async (req, { user }) => {
  const d = await body(req, schema);
  if (await one("SELECT 1 FROM users WHERE email=$1", [d.email])) return fail("Ya existe ese correo", 409);
  const r = await one<{ id: number }>("INSERT INTO users(email,name,role,password_hash) VALUES($1,$2,$3,$4) RETURNING id", [d.email, d.name, d.role, await hashPassword(d.password)]);
  await audit(user!.id, "user.create", { id: r!.id, role: d.role });
  return json({ ok: true, id: r!.id }, 201);
});
