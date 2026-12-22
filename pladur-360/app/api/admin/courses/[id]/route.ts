import { z } from "zod";
import { api, body, json } from "@/lib/http";
import { audit, STAFF } from "@/lib/auth";
import { query } from "@/lib/db";
const schema = z.object({ title: z.string().min(2).max(120).optional(), subtitle: z.string().max(200).optional(), description: z.string().max(2000).optional(), price_eur: z.number().min(0).max(10000).nullable().optional(), published: z.boolean().optional() });
export const PATCH = api(STAFF, async (req, { user, params }) => {
  const d = await body(req, schema);
  await query(`UPDATE courses SET title=COALESCE($2,title),subtitle=COALESCE($3,subtitle),description=COALESCE($4,description),price_eur=CASE WHEN $5::boolean THEN $6 ELSE price_eur END,published=COALESCE($7,published) WHERE id=$1`,
    [Number(params.id), d.title ?? null, d.subtitle ?? null, d.description ?? null, d.price_eur !== undefined, d.price_eur ?? null, d.published ?? null]);
  await audit(user!.id, "course.update", { id: params.id, ...d });
  return json({ ok: true });
});
