import { api, body, intId, bad } from "@/lib/api";
import { q, q1 } from "@/lib/db";
// Solo la administración cambia roles o concede acceso. Las notas y certificados NO se pueden editar desde ninguna ruta.
export const PUT = api<{ id: string }>({ roles: ["admin"] }, async (req, me, { id }) => {
  const uid = intId(id);
  const b = await body(req);
  if (b.role !== undefined) {
    if (!["admin", "teacher", "student"].includes(b.role)) throw bad("Rol no válido");
    if (uid === me!.id && b.role !== "admin") throw bad("No puedes quitarte a ti mismo el rol de administrador", 409);
    await q("UPDATE users SET role=$1 WHERE id=$2", [b.role, uid]);
  }
  if (b.grantAccess === true) {
    const c = await q1("SELECT id FROM courses WHERE status='active' ORDER BY position LIMIT 1");
    if (c) await q("INSERT INTO enrollments (user_id, course_id, source) VALUES ($1,$2,'admin') ON CONFLICT DO NOTHING", [uid, c.id]);
  }
  return { ok: true };
});
