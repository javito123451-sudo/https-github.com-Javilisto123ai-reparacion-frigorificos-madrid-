import fs from "node:fs";
import path from "node:path";
import { api, fail } from "@/lib/http";
import { hasCourseAccess } from "@/lib/auth";
import { one } from "@/lib/db";

export const GET = api("auth", async (req, { user, params }) => {
  const a = await one<{ filename: string; mime: string; storage_path: string; course_id: number | null }>(
    `SELECT a.filename,a.mime,a.storage_path,m.course_id FROM lesson_assets a LEFT JOIN lessons l ON l.id=a.lesson_id LEFT JOIN modules m ON m.id=l.module_id WHERE a.id=$1`, [Number(params.id)]);
  if (!a) return fail("No encontrado", 404);
  if (a.course_id && !(await hasCourseAccess(user!, a.course_id))) return fail("Sin acceso al curso", 403);
  const base = path.resolve(process.cwd(), process.env.STORAGE_DIR ?? "./storage", "uploads");
  const file = path.resolve(base, path.basename(a.storage_path)); // evita path traversal
  if (!file.startsWith(base) || !fs.existsSync(file)) return fail("Archivo no disponible", 404);
  const size = fs.statSync(file).size;
  const inline = new URL(req.url).searchParams.get("inline") === "1" && /^(video\/mp4|video\/webm)$/.test(a.mime);
  const disp = inline ? "inline" : `attachment; filename="${encodeURIComponent(a.filename)}"`;
  const base_h = { "Content-Type": a.mime, "Content-Disposition": disp, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Accept-Ranges": "bytes" };
  // Soporte de Range para poder reproducir y avanzar en el vídeo
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") ?? "");
  if (m && (m[1] || m[2])) {
    let start = m[1] ? Number(m[1]) : size - Number(m[2]);
    let end = m[1] && m[2] ? Number(m[2]) : size - 1;
    if (!(start >= 0 && start < size && end >= start)) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    end = Math.min(end, size - 1);
    const buf = Buffer.alloc(end - start + 1); const fd = fs.openSync(file, "r"); fs.readSync(fd, buf, 0, buf.length, start); fs.closeSync(fd);
    return new Response(buf, { status: 206, headers: { ...base_h, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(buf.length) } });
  }
  return new Response(fs.readFileSync(file), { headers: { ...base_h, "Content-Length": String(size) } });
});
