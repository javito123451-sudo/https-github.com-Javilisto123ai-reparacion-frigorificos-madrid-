import bcrypt from "bcryptjs";
import { api, body, str, bad } from "@/lib/api";
import { q, q1 } from "@/lib/db";

export const PATCH = api({}, async (req, user) => {
  const b = await body(req);
  if (b.name !== undefined) await q("UPDATE users SET name=$1 WHERE id=$2", [str(b.name, "Nombre", 80, 2), user!.id]);
  if (b.newPassword) {
    const cur = await q1<{ password_hash: string }>("SELECT password_hash FROM users WHERE id=$1", [user!.id]);
    if (!(await bcrypt.compare(str(b.currentPassword, "Contraseña actual", 200), cur!.password_hash))) throw bad("La contraseña actual no es correcta", 403);
    const np = str(b.newPassword, "Nueva contraseña", 200, 8);
    if (!/[A-Za-z]/.test(np) || !/\d/.test(np)) throw bad("La contraseña necesita letras y números");
    await q("UPDATE users SET password_hash=$1 WHERE id=$2", [await bcrypt.hash(np, 11), user!.id]);
  }
  // role, email, notas y certificados no se pueden cambiar desde aquí
  return { ok: true };
});
