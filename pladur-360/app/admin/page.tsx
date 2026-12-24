import Link from "next/link";
import { one, query } from "@/lib/db";
import { requirePageUser } from "@/lib/auth";
export const metadata = { title: "Panel administrativo" };
export default async function Admin() {
  const user = await requirePageUser(["administrador", "profesor"]);
  const s = (await one<any>(`SELECT (SELECT count(*) FROM users WHERE role='alumno') alumnos,(SELECT count(*) FROM enrollments WHERE status='activa') matriculas,
    (SELECT count(*) FROM quiz_attempts) intentos,(SELECT round(avg(score_pct),1) FROM quiz_attempts) media,(SELECT count(*) FROM lessons WHERE published AND review_status<>'revisada') sin_revisar,
    (SELECT count(*) FROM lesson_progress WHERE completed) completadas,(SELECT count(*) FROM system_sheets WHERE NOT verified) fichas_sin_verificar`))!;
  const recent = await query<any>("SELECT a.created_at,u.name,a.score_pct,a.passed,COALESCE(l.title,m.title) title FROM quiz_attempts a JOIN users u ON u.id=a.user_id LEFT JOIN lessons l ON l.id=a.lesson_id LEFT JOIN modules m ON m.id=a.module_id ORDER BY a.created_at DESC LIMIT 8");
  const cards: Array<[string, any]> = [["Alumnos", s.alumnos], ["Matrículas activas", s.matriculas], ["Exámenes realizados", s.intentos], ["Nota media", s.media ? `${s.media}%` : "—"], ["Lecciones completadas", s.completadas]];
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <h1 className="text-3xl font-extrabold">Panel administrativo <span className="badge ml-2 bg-[#182B3A] text-white capitalize">{user.role}</span></h1>
      <div className="grid gap-3 md:grid-cols-5">{cards.map(([l, v]) => (<div key={l} className="card"><p className="text-xs text-slate-500">{l}</p><p className="text-2xl font-extrabold" data-testid={`stat-${l}`}>{v}</p></div>))}</div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="card border-amber-300 bg-amber-50"><p className="font-bold">Antes de comercializar</p><ul className="mt-1 list-disc pl-5 text-sm"><li>{s.sin_revisar} lección(es) publicadas pendientes de revisión técnica.</li><li>{s.fichas_sin_verificar} ficha(s) de sistema sin verificar (datos de demostración).</li></ul></div>
        <div className="card"><p className="font-bold">Accesos rápidos</p><ul className="mt-1 list-disc pl-5 text-sm"><li><Link className="underline" href="/admin/contenidos">Editar contenidos</Link></li><li><Link className="underline" href="/admin/calificaciones">Consultar resultados</Link></li></ul></div>
      </div>
      <section className="card overflow-x-auto"><h2 className="text-xl font-extrabold">Últimos exámenes</h2>
        <table className="mt-2 w-full text-sm"><tbody>{recent.map((r: any, i: number) => (<tr key={i} className="border-b border-slate-100"><td className="py-1">{new Date(r.created_at).toLocaleString("es-ES")}</td><td>{r.name}</td><td>{r.title}</td><td className="font-bold">{Number(r.score_pct)}%</td><td>{r.passed ? "✔" : "✘"}</td></tr>))}</tbody></table></section>
    </div>
  );
}
