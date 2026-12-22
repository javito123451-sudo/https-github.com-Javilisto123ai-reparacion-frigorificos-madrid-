import { z } from "zod";
import { api, body, fail, json } from "@/lib/http";
import { audit, STAFF } from "@/lib/auth";
import { one } from "@/lib/db";
import { questionSchema } from "@/lib/schemas";
const schema = questionSchema.extend({ scope: z.enum(["lesson", "module_final"]), lesson_id: z.number().int().optional(), module_id: z.number().int() });
export const POST = api(STAFF, async (req, { user }) => {
  const d = await body(req, schema);
  if (d.scope === "lesson" && !d.lesson_id) return fail("Falta lesson_id", 422);
  const r = await one<{ id: number }>(
    `INSERT INTO questions(lesson_id,module_id,scope,position,type,prompt,payload,answer,explanation,review_topic,points)
     VALUES($1,$2,$3,(SELECT COALESCE(max(position),0)+1 FROM questions WHERE scope=$3 AND module_id=$2 AND COALESCE(lesson_id,0)=COALESCE($1,0)),$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
    [d.scope === "lesson" ? d.lesson_id : null, d.module_id, d.scope, d.type, d.prompt, JSON.stringify(d.payload), JSON.stringify(d.answer), d.explanation, d.review_topic ?? null, d.points]);
  await audit(user!.id, "question.create", { id: r!.id });
  return json({ ok: true, id: r!.id }, 201);
});
