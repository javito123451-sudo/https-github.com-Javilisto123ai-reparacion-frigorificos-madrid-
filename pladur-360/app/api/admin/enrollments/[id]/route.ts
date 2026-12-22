import { z } from "zod";
import { api, body, json } from "@/lib/http";
import { audit } from "@/lib/auth";
import { query } from "@/lib/db";
const schema = z.object({ status: z.enum(["activa", "revocada", "reembolsada"]) });
export const PATCH = api(["administrador"], async (req, { user, params }) => {
  const d = await body(req, schema);
  await query("UPDATE enrollments SET status=$2, updated_at=now() WHERE id=$1", [Number(params.id), d.status]);
  await audit(user!.id, "enrollment.status", { id: params.id, ...d });
  return json({ ok: true });
});
