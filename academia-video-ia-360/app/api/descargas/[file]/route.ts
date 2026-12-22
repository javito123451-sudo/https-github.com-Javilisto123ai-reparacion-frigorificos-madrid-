import fs from "node:fs";
import path from "node:path";
import { api, bad } from "@/lib/api";
import { q1 } from "@/lib/db";

// Lista cerrada de archivos descargables. 'teacher' = solo profesorado y administración.
const FILES: Record<string, { name: string; type: string; audience: "student" | "teacher" }> = {
  "manual-leccion-1.pdf": { name: "manual-leccion-1.pdf", type: "application/pdf", audience: "student" },
  "presentacion-leccion-1.pptx": { name: "presentacion-leccion-1.pptx", type: "application/vnd.openxmlformats-officedocument.presentationml.presentation", audience: "student" },
  "biblioteca-prompts-leccion-1.md": { name: "biblioteca-prompts-leccion-1.md", type: "text/markdown; charset=utf-8", audience: "student" },
  "guion-profesor-leccion-1.pdf": { name: "guion-profesor-leccion-1.pdf", type: "application/pdf", audience: "teacher" },
  "solucionario-profesor-leccion-1.pdf": { name: "solucionario-profesor-leccion-1.pdf", type: "application/pdf", audience: "teacher" },
  "narracion-leccion-1.md": { name: "narracion-leccion-1.md", type: "text/markdown; charset=utf-8", audience: "teacher" },
};

export const GET = api<{ file: string }>({}, async (_r, user, { file }) => {
  const f = Object.hasOwn(FILES, file) ? FILES[file] : undefined;
  if (!f) throw bad("Archivo no encontrado", 404);
  if (f.audience === "teacher" && user!.role === "student") throw bad("Archivo reservado al profesorado", 403);
  if (user!.role === "student") {
    const ok = await q1("SELECT 1 FROM enrollments e JOIN courses c ON c.id=e.course_id WHERE e.user_id=$1 AND c.slug='video-ia-desde-cero'", [user!.id]);
    if (!ok) throw bad("No tienes acceso a este curso", 403);
  }
  const buf = fs.readFileSync(path.join(process.cwd(), "private-files", "leccion-1", f.name));
  return new Response(new Uint8Array(buf), { headers: { "content-type": f.type, "content-disposition": `attachment; filename="${f.name}"`, "cache-control": "private, no-store" } });
});
