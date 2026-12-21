import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { q, one } from "@/lib/db";
import { PageHeader, Stat, fmtDate } from "@/components/ui";

export const metadata = { title: "Administración" };

export default async function AdminHome() {
  const u = await requirePermission("content.manage");
  const s = await one<any>(`SELECT (SELECT count(*) FROM users WHERE role='alumno')::int AS students,(SELECT count(*) FROM enrollments WHERE status='active')::int AS enr,
    (SELECT count(*) FROM attempts)::int AS attempts,(SELECT count(*) FROM certificates WHERE revoked_at IS NULL)::int AS certs,
    (SELECT count(*) FROM lessons WHERE status='published')::int AS pub,(SELECT count(*) FROM lessons WHERE status<>'published')::int AS pend`);
  const recent = await q<any>(`SELECT a.percent,a.passed,a.created_at,u.name,z.title FROM attempts a JOIN users u ON u.id=a.user_id JOIN quizzes z ON z.id=a.quiz_id ORDER BY a.created_at DESC LIMIT 8`);
  return (
    <div className="space-y-6">
      <PageHeader title="Panel de administración" subtitle={`Sesión: ${u.name} (${u.role}). Gestiona contenidos, alumnos y resultados.`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Stat icon="users" label="Alumnos" value={s.students} hint={`${s.enr} matrículas activas`} /><Stat icon="book" label="Lecciones" value={`${s.pub} publicadas`} hint={`${s.pend} pendientes/borrador`} /><Stat icon="exam" label="Intentos de evaluación" value={s.attempts} />
      </div>
      <section><h2 className="mb-3 text-xl font-bold text-navy">Últimos resultados</h2>
        {recent.length === 0 ? <p className="text-sm text-slate">Sin intentos todavía.</p> : <div className="card overflow-x-auto !p-0"><table className="w-full text-sm"><thead className="bg-navy-50 text-left text-navy"><tr><th className="p-3">Alumno</th><th className="p-3">Evaluación</th><th className="p-3">Nota</th><th className="p-3">Fecha</th></tr></thead><tbody>{recent.map((r: any, i: number) => <tr key={i} className="border-t border-navy/10"><td className="p-3">{r.name}</td><td className="p-3">{r.title}</td><td className="p-3 font-semibold">{Math.round(r.percent)} % {r.passed ? "✓" : ""}</td><td className="p-3 text-slate">{fmtDate(r.created_at, true)}</td></tr>)}</tbody></table></div>}</section>
      <div className="flex flex-wrap gap-3"><Link className="btn-primary" href="/admin/cursos">Editar contenidos</Link><Link className="btn-ghost" href="/admin/alumnos">Ver alumnos</Link></div>
    </div>
  );
}
