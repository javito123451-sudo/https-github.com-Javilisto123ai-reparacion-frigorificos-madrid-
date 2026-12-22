import { api, body } from "@/lib/api";
import { checkTool } from "@/lib/admin-checks";
import { q1 } from "@/lib/db";
export const POST = api({ roles: ["admin", "teacher"] }, async (req) => {
  const t = checkTool(await body(req));
  const r = await q1("INSERT INTO tools (name, model, clip_seconds, credits, source_url, reviewed_on, notes) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id", [t.name, t.model, t.clip_seconds, t.credits, t.source_url, t.reviewed_on, t.notes]);
  return { id: r!.id };
});
