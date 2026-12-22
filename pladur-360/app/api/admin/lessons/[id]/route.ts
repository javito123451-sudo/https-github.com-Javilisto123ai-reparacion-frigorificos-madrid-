import { z } from "zod";
import { api, body, fail, json } from "@/lib/http";
import { audit, STAFF } from "@/lib/auth";
import { one, query } from "@/lib/db";

const block = z.discriminatedUnion("t", [
  z.object({ t: z.literal("h"), text: z.string().max(300) }), z.object({ t: z.literal("p"), text: z.string().max(5000) }),
  z.object({ t: z.literal("ul"), items: z.array(z.string().max(1000)).max(40) }), z.object({ t: z.literal("note"), text: z.string().max(2000) }),
  z.object({ t: z.literal("warn"), text: z.string().max(2000) }), z.object({ t: z.literal("verify"), text: z.string().max(2000) }),
  z.object({ t: z.literal("diagram"), key: z.string().max(80), caption: z.string().max(300) }),
]);
const schema = z.object({
  title: z.string().min(2).max(160).optional(), duration_min: z.number().int().min(1).max(240).nullable().optional(),
  objectives: z.array(z.string().max(300)).max(20).optional(), content: z.array(block).max(200).optional(),
  glossary: z.array(z.object({ term: z.string().max(80), def: z.string().max(500) })).max(100).optional(),
  published: z.boolean().optional(), review_status: z.enum(["pendiente_revision", "revisada"]).optional(),
});

export const PATCH = api(STAFF, async (req, { user, params }) => {
  const d = await body(req, schema);
  const id = Number(params.id);
  const cur = await one<{ content: any[] }>("SELECT content FROM lessons WHERE id=$1", [id]);
  if (!cur) return fail("No encontrada", 404);
  const nextContent = d.content ?? cur.content;
  if (d.published === true && (!nextContent || nextContent.length === 0)) return fail("No se puede publicar una lección sin contenido.", 409);
  if (d.review_status === "revisada" && user!.role !== "administrador") return fail("Solo un administrador puede marcar una lección como revisada técnicamente.", 403);
  await query(
    `UPDATE lessons SET title=COALESCE($2,title), duration_min=CASE WHEN $3::boolean THEN $4 ELSE duration_min END, objectives=COALESCE($5,objectives),
       content=COALESCE($6,content), glossary=COALESCE($7,glossary), published=COALESCE($8,published), review_status=COALESCE($9,review_status) WHERE id=$1`,
    [id, d.title ?? null, d.duration_min !== undefined, d.duration_min ?? null, d.objectives ? JSON.stringify(d.objectives) : null,
     d.content ? JSON.stringify(d.content) : null, d.glossary ? JSON.stringify(d.glossary) : null, d.published ?? null, d.review_status ?? null]);
  await audit(user!.id, "lesson.update", { id, fields: Object.keys(d) });
  return json({ ok: true });
});
