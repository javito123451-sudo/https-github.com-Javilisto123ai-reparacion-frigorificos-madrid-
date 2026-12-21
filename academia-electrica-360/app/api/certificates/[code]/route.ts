import { NextResponse } from "next/server";
import { one } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { isStaff } from "@/lib/permissions";
import { buildCertificatePdf } from "@/lib/certificate-pdf";

export async function GET(_: Request, { params }: { params: Promise<{ code: string }> }) {
  const user = await getUser();
  if (!user) return new NextResponse("No autenticado", { status: 401 });
  const { code } = await params;
  const c = await one<any>(`SELECT ce.*, u.name, c.title AS course, l.title AS lesson FROM certificates ce JOIN users u ON u.id=ce.user_id JOIN courses c ON c.id=ce.course_id LEFT JOIN lessons l ON l.id=ce.lesson_id WHERE ce.code=$1`, [code]);
  if (!c || c.revoked_at) return new NextResponse("Certificado no disponible", { status: 404 });
  if (c.user_id !== user.id && !isStaff(user.role)) return new NextResponse("Sin permiso", { status: 403 });
  const pdf = await buildCertificatePdf({ code: c.code, studentName: c.name, courseTitle: c.course, lessonTitle: c.lesson, scope: c.scope, percent: c.final_percent, issuedAt: new Date(c.issued_at), verifyUrl: `${process.env.APP_URL ?? ""}/verificar/${c.code}` });
  return new NextResponse(new Uint8Array(pdf), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="certificado-${c.code}.pdf"`, "Cache-Control": "private, no-store" } });
}
