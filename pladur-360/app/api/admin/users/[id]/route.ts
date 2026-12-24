import { z } from "zod";
import { api, body, fail, json } from "@/lib/http";
import { audit } from "@/lib/auth";
import { query } from "@/lib/db";
const schema = z.object({ role: z.enum(["administrador", "profesor", "alumno"]).optional(), active: z.boolean().optional() });
export const PATCH = api(["administrador"], async (req, { user, params }) => {
  const d = await body(req, schema);
  const id = Number(params.id);
  if (id === user!.id && (d.role && d.role !== "administrador" || d.active === false)) return fail("No puedes quitarte el rol de administrador ni desactivarte a ti mismo.", 409);
  await query("UPDATE users SET role=COALESCE($2,role), active=COALESCE($3,active), token_version=token_version+CASE WHEN $2::text IS NOT NULL OR $3::boolean IS FALSE THEN 1 ELSE 0 END WHERE id=$1", [id, d.role ?? null, d.active ?? null]);
  await audit(user!.id, "user.update", { id, ...d });
  return json({ ok: true });
});
