import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { one } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { isStaff } from "@/lib/permissions";
import { isEnrolled } from "@/lib/content";

const MIME: Record<string, string> = { ".mp4": "video/mp4", ".webm": "video/webm", ".mov": "video/quicktime" };

/** Sirve el vídeo subido por el profesor con soporte de Range (salto en el reproductor). Solo alumnos matriculados o personal. */
export async function GET(req: Request, { params }: { params: Promise<{ lessonId: string }> }) {
  const user = await getUser();
  if (!user) return new NextResponse("No autenticado", { status: 401 });
  const { lessonId } = await params;
  const l = await one<any>("SELECT l.video_file, l.status, m.course_id FROM lessons l JOIN modules m ON m.id=l.module_id WHERE l.id=$1", [Number(lessonId) || 0]);
  if (!l?.video_file) return new NextResponse("No encontrado", { status: 404 });
  if (!isStaff(user.role) && (l.status !== "published" || !(await isEnrolled(user.id, l.course_id)))) return new NextResponse("Sin permiso", { status: 403 });
  const root = path.resolve(process.cwd(), "storage/uploads");
  const abs = path.resolve(root, path.basename(l.video_file));
  if (!abs.startsWith(root + path.sep) || !fs.existsSync(abs)) return new NextResponse("Archivo no disponible", { status: 404 });
  const size = fs.statSync(abs).size;
  const type = MIME[path.extname(abs).toLowerCase()] ?? "application/octet-stream";
  const range = req.headers.get("range");
  if (range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    const start = m && m[1] ? parseInt(m[1], 10) : 0;
    const end = m && m[2] ? Math.min(parseInt(m[2], 10), size - 1) : size - 1;
    if (start >= size || start > end) return new NextResponse(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    const stream = fs.createReadStream(abs, { start, end });
    return new NextResponse(stream as any, { status: 206, headers: { "Content-Type": type, "Content-Range": `bytes ${start}-${end}/${size}`, "Accept-Ranges": "bytes", "Content-Length": String(end - start + 1), "Cache-Control": "private, no-store" } });
  }
  return new NextResponse(fs.createReadStream(abs) as any, { headers: { "Content-Type": type, "Accept-Ranges": "bytes", "Content-Length": String(size), "Cache-Control": "private, no-store" } });
}
