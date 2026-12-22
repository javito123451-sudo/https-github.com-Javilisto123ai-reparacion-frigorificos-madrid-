import { api, body, intId } from "@/lib/api";
import { q } from "@/lib/db";
import { checkChallenge } from "@/lib/admin-checks";
export const PUT = api<{ id: string }>({ roles: ["admin", "teacher"] }, async (req, _u, { id }) => {
  const c = checkChallenge(await body(req));
  await q("UPDATE challenges SET type=$1, prompt=$2, data=$3, explanation=$4, active=$5 WHERE id=$6", [c.type, c.prompt, JSON.stringify(c.data), c.explanation, c.active, intId(id)]);
  return { ok: true };
});
export const DELETE = api<{ id: string }>({ roles: ["admin", "teacher"] }, async (_r, _u, { id }) => {
  await q("DELETE FROM challenges WHERE id=$1", [intId(id)]);
  return { ok: true };
});
