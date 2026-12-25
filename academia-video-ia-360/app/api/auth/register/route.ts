import bcrypt from "bcryptjs";
import { api, body, str, bad } from "@/lib/api";
import { q1, q, tx } from "@/lib/db";
import { createSession } from "@/lib/session";
import { isTestMode } from "@/lib/hotmart";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const POST = api({ auth: false }, async (req) => {
  const b = await body(req);
  const name = str(b.name, "Nombre", 80, 2);
  const email = str(b.email, "Correo", 200).toLowerCase();
  const password = str(b.password, "Contraseña", 200, 8);
  if (!EMAIL.test(email)) throw bad("El correo no parece válido");
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) throw bad("La contraseña necesita al menos 8 caracteres, con letras y números");
  if (await q1("SELECT 1 FROM users WHERE email=$1", [email])) throw bad("Ya existe una cuenta con ese correo", 409);
  const hash = await bcrypt.hash(password, 11);
  // El rol siempre es 'student': el navegador no puede elegirlo.
  const user = await tx(async (c) => {
    const u = (await c.query("INSERT INTO users (email, name, password_hash, role) VALUES ($1,$2,$3,'student') RETURNING id", [email, name, hash])).rows[0];
    // compras de Hotmart recibidas antes del registro
    await c.query(`INSERT INTO enrollments (user_id, course_id, source, external_ref)
                   SELECT $1, course_id, 'hotmart', external_ref FROM pending_enrollments WHERE email=$2 ON CONFLICT DO NOTHING`, [u.id, email]);
    await c.query("DELETE FROM pending_enrollments WHERE email=$1", [email]);
    // Modo de pruebas (sin credenciales de Hotmart): acceso al curso activo SIN compra y sin simular pagos
    if (isTestMode())
      await c.query(`INSERT INTO enrollments (user_id, course_id, source) SELECT $1, id, 'test_mode' FROM courses WHERE status='active' ON CONFLICT DO NOTHING`, [u.id]);
    return u;
  });
  await createSession(user.id);
  return { ok: true };
});
