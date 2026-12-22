import { z } from "zod";
import { api, body, fail, json } from "@/lib/http";
import { audit, STAFF } from "@/lib/auth";
import { one, query } from "@/lib/db";
const schema = z.object({ title: z.string().min(2).max(120).optional(), summary: z.string().max(600).optional(), status: z.enum(["disponible", "borrador", "proximamente"]).optional() });
export const PATCH = api(STAFF, async (req, { user, params }) => {
  const d = await body(req, schema);
  if (d.status === "disponible") {
    const r = await one<{ pub: string; q: string }>(
      `SELECT (SELECT count(*) FROM lessons WHERE module_id=$1 AND published AND jsonb_array_length(content)>0) pub,
              (SELECT count(*) FROM questions WHERE module_id=$1 AND scope='module_final') q`, [Number(params.id)]);
    if (!Number(r?.pub)) return fail("No se puede marcar como disponible un módulo sin lecciones publicadas con contenido.", 409);
    if (!Number(r?.q)) return fail("Un módulo disponible necesita un examen final con preguntas.", 409);
  }
  await query("UPDATE modules SET title=COALESCE($2,title),summary=COALESCE($3,summary),status=COALESCE($4,status) WHERE id=$1", [Number(params.id), d.title ?? null, d.summary ?? null, d.status ?? null]);
  await audit(user!.id, "module.update", { id: params.id, ...d });
  return json({ ok: true });
});
