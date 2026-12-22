import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { api, fail, json } from "@/lib/http";
import { audit, STAFF } from "@/lib/auth";
import { one } from "@/lib/db";

const ALLOWED: Record<string, { kind: "pdf" | "pptx" | "video" | "otro"; mime: string }> = {
  ".pdf": { kind: "pdf", mime: "application/pdf" },
  ".pptx": { kind: "pptx", mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation" },
  ".mp4": { kind: "video", mime: "video/mp4" }, ".webm": { kind: "video", mime: "video/webm" },
};
const MAX = 200 * 1024 * 1024;

export const POST = api(STAFF, async (req, { user }) => {
  const form = await req.formData();
  const file = form.get("file"); const lessonId = Number(form.get("lessonId")); const title = String(form.get("title") ?? "").trim();
  if (!(file instanceof File) || !Number.isInteger(lessonId) || title.length < 2) return fail("Faltan archivo, lección o título", 422);
  const ext = path.extname(file.name).toLowerCase();
  const meta = ALLOWED[ext];
  if (!meta) return fail("Tipo de archivo no permitido (pdf, pptx, mp4, webm)", 415);
  if (file.size > MAX) return fail("Archivo demasiado grande (máx. 200 MB)", 413);
  const exists = await one("SELECT 1 FROM lessons WHERE id=$1", [lessonId]);
  if (!exists) return fail("Lección inexistente", 404);
  const dir = path.resolve(process.cwd(), process.env.STORAGE_DIR ?? "./storage", "uploads");
  fs.mkdirSync(dir, { recursive: true });
  const stored = `${crypto.randomUUID()}${ext}`;
  fs.writeFileSync(path.join(dir, stored), Buffer.from(await file.arrayBuffer()));
  const r = await one<{ id: number }>(
    "INSERT INTO lesson_assets(lesson_id,kind,title,filename,mime,size_bytes,storage_path) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id",
    [lessonId, meta.kind, title, path.basename(file.name).replace(/[^\w.\- ]/g, "_"), meta.mime, file.size, stored]);
  await audit(user!.id, "asset.upload", { id: r!.id, lessonId });
  return json({ ok: true, id: r!.id }, 201);
});
