import { json } from "@/lib/http";
import { one } from "@/lib/db";
export async function GET() {
  try { await one("SELECT 1"); return json({ ok: true, db: "up" }); } catch { return json({ ok: false, db: "down" }, 503); }
}
