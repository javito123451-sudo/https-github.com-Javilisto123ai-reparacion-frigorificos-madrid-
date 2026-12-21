import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { one } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { isStaff } from "@/lib/permissions";
import { isEnrolled } from "@/lib/content";

const ALLOWED = ["manuales", "presentaciones", "evaluaciones", "courses", "storage/uploads", "certificados"];

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return new NextResponse("No autenticado", { status: 401 });
  const { id } = await params;
  const r = await one<any>("SELECT r.*, COALESCE(r.course_id, (SELECT m.course_id FROM lessons l JOIN modules m ON m.id=l.module_id WHERE l.id=r.lesson_id)) AS cid FROM resources r WHERE r.id=$1", [Number(id) || 0]);
  if (!r) return new NextResponse("No encontrado", { status: 404 });
  const staff = isStaff(user.role);
  if (r.staff_only && !staff) return new NextResponse("Sin permiso", { status: 403 });
  if (!staff && !(r.cid && (await isEnrolled(user.id, r.cid)))) return new NextResponse("Sin permiso", { status: 403 });
  const abs = path.resolve(/*turbopackIgnore: true*/ process.cwd(), r.file_path);
  const okDir = ALLOWED.some((d) => abs.startsWith(path.resolve(/*turbopackIgnore: true*/ process.cwd(), d) + path.sep));
  if (!okDir || !fs.existsSync(abs)) return new NextResponse("Archivo no disponible", { status: 404 });
  const buf = fs.readFileSync(abs);
  const name = path.basename(abs);
  return new NextResponse(new Uint8Array(buf), { headers: { "Content-Type": r.mime, "Content-Disposition": `attachment; filename="${name}"`, "Content-Length": String(buf.length), "Cache-Control": "private, no-store" } });
}
