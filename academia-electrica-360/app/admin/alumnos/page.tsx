import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { q } from "@/lib/db";
import { PageHeader, fmtDate } from "@/components/ui";

export const metadata = { title: "Alumnos" };
export default async function Alumnos({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requirePermission("students.read");
  const term = ((await searchParams).q ?? "").trim();
  const rows = await q<any>(`SELECT u.id,u.name,u.email,u.level,u.active,u.is_demo,u.created_at,
    (SELECT count(*)::int FROM enrollments e WHERE e.user_id=u.id AND e.status='active') AS enr,
    (SELECT count(*)::int FROM lesson_progress p WHERE p.user_id=u.id AND p.completed_at IS NOT NULL) AS done,
    (SELECT avg(b) FROM (SELECT max(a.percent) b FROM attempts a JOIN quizzes z ON z.id=a.quiz_id WHERE a.user_id=u.id AND z.kind IN ('exam','final') GROUP BY a.quiz_id) t) AS avg,
    COALESCE((SELECT sum(amount) FROM xp_events WHERE user_id=u.id),0)::int AS xp
    FROM users u WHERE u.role='alumno' AND ($1='' OR u.name ILIKE '%'||$1||'%' OR u.email ILIKE '%'||$1||'%') ORDER BY u.created_at DESC LIMIT 200`, [term]);
  return (
    <div className="space-y-4">
      <PageHeader title="Alumnos y progreso" subtitle="Consulta el avance y los resultados de cada alumno." />
      <form className="flex gap-2"><input name="q" defaultValue={term} placeholder="Buscar por nombre o correo" className="input !w-80" aria-label="Buscar alumno" /><button className="btn-ghost">Buscar</button></form>
      <div className="card overflow-x-auto !p-0"><table className="w-full text-sm"><thead className="bg-navy-50 text-left text-navy"><tr><th className="p-3">Alumno</th><th className="p-3">Nivel</th><th className="p-3">Matrículas</th><th className="p-3">Lecciones completadas</th><th className="p-3">Nota media</th><th className="p-3">XP</th><th className="p-3">Alta</th></tr></thead>
        <tbody>{rows.map((r: any) => <tr key={r.id} className="border-t border-navy/10"><td className="p-3"><Link className="font-semibold text-navy underline" href={`/admin/alumnos/${r.id}`}>{r.name}</Link>{r.is_demo && <span className="chip ml-2 !bg-gold-100 !text-gold-700">demo</span>}{!r.active && <span className="chip ml-2 !bg-red-100 !text-bad">inactivo</span>}<div className="text-xs text-slate">{r.email}</div></td><td className="p-3 capitalize">{r.level}</td><td className="p-3">{r.enr}</td><td className="p-3">{r.done}</td><td className="p-3">{r.avg === null ? "—" : `${Math.round(r.avg)} %`}</td><td className="p-3">{r.xp}</td><td className="p-3 text-slate">{fmtDate(r.created_at)}</td></tr>)}</tbody></table></div>
    </div>
  );
}
