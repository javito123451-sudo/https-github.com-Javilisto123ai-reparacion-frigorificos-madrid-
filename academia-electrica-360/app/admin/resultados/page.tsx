import { requirePermission } from "@/lib/auth";
import { q } from "@/lib/db";
import { PageHeader, fmtDate } from "@/components/ui";

export const metadata = { title: "Resultados" };
export default async function Resultados() {
  await requirePermission("results.read");
  const byQuiz = await q<any>(`SELECT z.id,z.title,z.kind,count(a.id)::int AS n,count(DISTINCT a.user_id)::int AS students,avg(a.percent) AS avg,
     (count(*) FILTER (WHERE a.passed))::int AS passed FROM quizzes z LEFT JOIN attempts a ON a.quiz_id=z.id GROUP BY z.id ORDER BY z.id`);
  const hard = await q<any>(`SELECT qq.prompt, z.title, count(*)::int AS fails FROM attempts a, jsonb_array_elements(a.details->'results') r JOIN questions qq ON qq.id=(r->>'questionId')::int JOIN quizzes z ON z.id=qq.quiz_id WHERE (r->>'correct')::boolean = false GROUP BY qq.id,z.title ORDER BY fails DESC LIMIT 5`).catch(() => []);
  const last = await q<any>(`SELECT a.created_at,a.percent,a.passed,u.name,z.title FROM attempts a JOIN users u ON u.id=a.user_id JOIN quizzes z ON z.id=a.quiz_id ORDER BY a.created_at DESC LIMIT 40`);
  return (
    <div className="space-y-6">
      <PageHeader title="Resultados" subtitle="Rendimiento por evaluación y últimos intentos." />
      <div className="card overflow-x-auto !p-0"><table className="w-full text-sm"><thead className="bg-navy-50 text-left text-navy"><tr><th className="p-3">Evaluación</th><th className="p-3">Intentos</th><th className="p-3">Alumnos</th><th className="p-3">Nota media</th><th className="p-3">Aprobados</th></tr></thead>
        <tbody>{byQuiz.map((r: any) => <tr key={r.id} className="border-t border-navy/10"><td className="p-3">{r.title}</td><td className="p-3">{r.n}</td><td className="p-3">{r.students}</td><td className="p-3">{r.avg === null ? "—" : `${Math.round(r.avg)} %`}</td><td className="p-3">{r.passed}</td></tr>)}</tbody></table></div>
      {hard.length > 0 && <section><h2 className="mb-2 text-lg font-bold text-navy">Preguntas más falladas</h2><ul className="space-y-1 text-sm">{hard.map((h: any, i: number) => <li key={i} className="card !py-2">{h.prompt} <span className="text-slate">({h.title}) · {h.fails} fallos</span></li>)}</ul></section>}
      <section><h2 className="mb-2 text-lg font-bold text-navy">Últimos intentos</h2><div className="card overflow-x-auto !p-0"><table className="w-full text-sm"><tbody>{last.map((r: any, i: number) => <tr key={i} className="border-t border-navy/10 first:border-0"><td className="p-3">{r.name}</td><td className="p-3">{r.title}</td><td className="p-3 font-semibold">{Math.round(r.percent)} %</td><td className="p-3">{r.passed ? "Superado" : "No superado"}</td><td className="p-3 text-slate">{fmtDate(r.created_at, true)}</td></tr>)}</tbody></table></div></section>
    </div>
  );
}
