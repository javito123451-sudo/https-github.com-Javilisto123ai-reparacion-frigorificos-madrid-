import { api, body, bad } from "@/lib/api";
import { q, q1 } from "@/lib/db";
const KINDS = ["planner", "builder_draft", "calculator"];
export const GET = api({}, async (req, user) => {
  const kind = new URL(req.url).searchParams.get("kind") ?? "";
  if (!KINDS.includes(kind)) throw bad("Tipo no válido");
  const r = await q1("SELECT data FROM lab_saves WHERE user_id=$1 AND kind=$2", [user!.id, kind]);
  return { data: r?.data ?? null };
});
export const POST = api({}, async (req, user) => {
  const b = await body(req);
  if (!KINDS.includes(b.kind)) throw bad("Tipo no válido");
  const json = JSON.stringify(b.data ?? null);
  if (json.length > 50_000) throw bad("Demasiados datos");
  await q(`INSERT INTO lab_saves (user_id, kind, data) VALUES ($1,$2,$3) ON CONFLICT (user_id, kind) DO UPDATE SET data=$3, updated_at=now()`, [user!.id, b.kind, json]);
  return { ok: true };
});
