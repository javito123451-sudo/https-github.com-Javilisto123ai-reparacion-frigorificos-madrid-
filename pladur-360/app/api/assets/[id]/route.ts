import fs from "node:fs";
import path from "node:path";
import { api, fail } from "@/lib/http";
import { hasCourseAccess } from "@/lib/auth";
import { one } from "@/lib/db";

export const GET = api("auth", async (_req, { user, params }) => {
  const a = await one<{ filename: string; mime: string; storage_path: string; course_id: number | null }>(
    `SELECT a.filename,a.mime,a.storage_path,m.course_id FROM lesson_assets a LEFT JOIN lessons l ON l.id=a.lesson_id LEFT JOIN modules m ON m.id=l.module_id WHERE a.id=$1`, [Number(params.id)]);
  if (!a) return fail("No encontrado", 404);
  if (a.course_id && !(await hasCourseAccess(user!, a.course_id))) return fail("Sin acceso al curso", 403);
  const base = path.resolve(process.cwd(), process.env.STORAGE_DIR ?? "./storage", "uploads");
  const file = path.resolve(base, path.basename(a.storage_path)); // evita path traversal
  if (!file.startsWith(base) || !fs.existsSync(file)) return fail("Archivo no disponible", 404);
  const data = fs.readFileSync(file);
  return new Response(data, { headers: { "Content-Type": a.mime, "Content-Disposition": `attachment; filename="${encodeURIComponent(a.filename)}"`, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
});
