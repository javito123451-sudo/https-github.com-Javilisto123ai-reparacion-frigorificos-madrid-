import { z } from "zod";
import { api, body, fail, json } from "@/lib/http";
import { audit, createSession, hashPassword, rateLimit } from "@/lib/auth";
import { one, query } from "@/lib/db";

const schema = z.object({
  name: z.string().trim().min(2, "Indica tu nombre").max(80),
  email: z.string().trim().toLowerCase().email("Correo no válido").max(160),
  password: z.string().min(10, "Mínimo 10 caracteres").max(128)
    .refine((p) => /[A-Za-z]/.test(p) && /\d/.test(p), "Debe incluir letras y números"),
});

export const POST = api("public", async (req) => {
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (!(await rateLimit(`reg:${ip}`, 10, 3600))) return fail("Demasiados registros desde esta red. Inténtalo más tarde.", 429);
  const d = await body(req, schema);
  const exists = await one("SELECT 1 FROM users WHERE email=$1", [d.email]);
  if (exists) return fail("Ya existe una cuenta con ese correo.", 409);
  const u = await one<{ id: number; token_version: number }>(
    "INSERT INTO users(email,name,password_hash,role) VALUES($1,$2,$3,'alumno') RETURNING id,token_version", [d.email, d.name, await hashPassword(d.password)]);
  // Enlazar compras previas (Hotmart) hechas con este correo
  await query("UPDATE enrollments SET user_id=$1, updated_at=now() WHERE lower(email)=lower($2) AND user_id IS NULL", [u!.id, d.email]);
  if (process.env.ENROLLMENT_MODE !== "hotmart") {
    await query(
      `INSERT INTO enrollments(user_id,email,course_id,status,source) SELECT $1,$2,id,'activa','registro_abierto' FROM courses WHERE published
       ON CONFLICT (email,course_id) DO NOTHING`, [u!.id, d.email]);
  }
  await audit(u!.id, "register", { email: d.email });
  await createSession(u!.id, u!.token_version);
  return json({ ok: true }, 201);
});
