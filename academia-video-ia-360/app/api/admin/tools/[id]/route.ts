import { api, body, intId } from "@/lib/api";
import { q } from "@/lib/db";
import { checkTool } from "@/lib/admin-checks";
export const PUT = api<{ id: string }>({ roles: ["admin", "teacher"] }, async (req, _u, { id }) => {
  const t = checkTool(await body(req));
  await q("UPDATE tools SET name=$1, model=$2, clip_seconds=$3, credits=$4, source_url=$5, reviewed_on=$6, notes=$7, updated_at=now() WHERE id=$8", [t.name, t.model, t.clip_seconds, t.credits, t.source_url, t.reviewed_on, t.notes, intId(id)]);
  return { ok: true };
});
export const DELETE = api<{ id: string }>({ roles: ["admin", "teacher"] }, async (_r, _u, { id }) => {
  await q("DELETE FROM tools WHERE id=$1", [intId(id)]);
  return { ok: true };
});
