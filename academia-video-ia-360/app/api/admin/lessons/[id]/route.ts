import { api, body, str, intId, bad } from "@/lib/api";
import { q, q1 } from "@/lib/db";

export const PUT = api<{ id: string }>({ roles: ["admin", "teacher"] }, async (req, user, { id }) => {
  const lid = intId(id);
  const b = await body(req);
  const cur = await q1("SELECT id FROM lessons WHERE id=$1", [lid]);
  if (!cur) throw bad("Lección no encontrada", 404);
  const objectives = Array.isArray(b.objectives) ? b.objectives.map((o: unknown) => str(o, "Objetivo", 300)).slice(0, 12) : [];
  const status = b.status === "developed" ? "developed" : "pending";
  await q(`UPDATE lessons SET title=$1, status=$2, duration_min=$3, objectives=$4, video_url=$5, body_md=$6, updated_at=now(), updated_by=$7 WHERE id=$8`,
    [str(b.title, "Título", 200), status, typeof b.duration_min === "string" ? b.duration_min.slice(0, 40) : "", JSON.stringify(objectives), videoUrl(b.video_url), typeof b.body_md === "string" ? b.body_md.slice(0, 60_000) : "", user!.id, lid]);
  return { ok: true };
});
function videoUrl(v: unknown) {
  if (typeof v !== "string" || !v.trim()) return "";
  const u = v.trim();
  if (!/^https:\/\//i.test(u)) throw bad("La URL del vídeo debe empezar por https://");
  return u.slice(0, 500);
}
