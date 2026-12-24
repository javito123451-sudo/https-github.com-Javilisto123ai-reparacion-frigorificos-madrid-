import fs from "node:fs";
import path from "node:path";
import { api, json } from "@/lib/http";
import { audit, STAFF } from "@/lib/auth";
import { one, query } from "@/lib/db";
export const DELETE = api(STAFF, async (_req, { user, params }) => {
  const a = await one<{ storage_path: string }>("DELETE FROM lesson_assets WHERE id=$1 RETURNING storage_path", [Number(params.id)]);
  if (a) {
    const base = path.resolve(process.cwd(), process.env.STORAGE_DIR ?? "./storage", "uploads");
    const same = await one("SELECT 1 FROM lesson_assets WHERE storage_path=$1", [a.storage_path]);
    const f = path.resolve(base, path.basename(a.storage_path));
    if (!same && f.startsWith(base) && fs.existsSync(f)) fs.unlinkSync(f);
  }
  await audit(user!.id, "asset.delete", { id: params.id });
  void query;
  return json({ ok: true });
});
