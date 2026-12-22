import { api, body, json } from "@/lib/http";
import { audit, STAFF } from "@/lib/auth";
import { query } from "@/lib/db";
import { questionSchema } from "@/lib/schemas";
export const PATCH = api(STAFF, async (req, { user, params }) => {
  const d = await body(req, questionSchema);
  await query("UPDATE questions SET type=$2,prompt=$3,payload=$4,answer=$5,explanation=$6,review_topic=$7,points=$8 WHERE id=$1",
    [Number(params.id), d.type, d.prompt, JSON.stringify(d.payload), JSON.stringify(d.answer), d.explanation, d.review_topic ?? null, d.points]);
  await audit(user!.id, "question.update", { id: params.id });
  return json({ ok: true });
});
export const DELETE = api(STAFF, async (_req, { user, params }) => {
  await query("DELETE FROM questions WHERE id=$1", [Number(params.id)]);
  await audit(user!.id, "question.delete", { id: params.id });
  return json({ ok: true });
});
