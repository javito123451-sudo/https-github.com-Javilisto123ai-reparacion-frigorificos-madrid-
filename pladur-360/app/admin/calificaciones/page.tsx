import { query } from "@/lib/db";
export const metadata = { title: "Calificaciones" };
export const dynamic = "force-dynamic";
export default async function Calif() {
  const summary = await query<any>(`SELECT u.id,u.name,u.email,count(a.id) intentos,round(avg(a.score_pct),1) media,max(a.score_pct) mejor,
      (SELECT count(*) FROM lesson_progress p WHERE p.user_id=u.id AND p.completed) lecciones,
      (SELECT COALESCE(sum(points),0) FROM points_ledger pl WHERE pl.user_id=u.id) puntos
    FROM users u LEFT JOIN quiz_attempts a ON a.user_id=u.id WHERE u.role='alumno' GROUP BY u.id ORDER BY u.name`);
  const rows = await query<any>(`SELECT a.created_at,u.name,a.scope,a.score_pct,a.correct,a.total,a.passed,COALESCE(l.title,m.title) title FROM quiz_attempts a JOIN users u ON u.id=a.user_id LEFT JOIN lessons l ON l.id=a.lesson_id LEFT JOIN modules m ON m.id=a.module_id ORDER BY a.created_at DESC LIMIT 100`);
  const hard = await query<any>(`SELECT q.prompt, count(*) filter (WHERE (d->>'correct')::boolean = false) fallos, count(*) total FROM quiz_attempts a, jsonb_array_elements(a.detail) d JOIN questions q ON q.id=(d->>'questionId')::int GROUP BY q.id,q.prompt HAVING count(*)>0 ORDER BY fallos DESC LIMIT 5`);
  return (<div className="mx-auto max-w-6xl space-y-6"><h1 className="text-3xl font-extrabold">Calificaciones</h1>
    <section className="card overflow-x-auto"><h2 className="text-xl font-extrabold">Resumen por alumno</h2><table className="mt-2 w-full text-sm" data-testid="grades-summary"><thead><tr className="border-b text-left"><th className="py-1">Alumno</th><th>Lecciones</th><th>Intentos</th><th>Media</th><th>Mejor</th><th>Puntos</th></tr></thead>
      <tbody>{summary.map((s: any) => (<tr key={s.id} className="border-b border-slate-100"><td className="py-1.5">{s.name}<span className="block text-xs text-slate-500">{s.email}</span></td><td>{s.lecciones}</td><td>{s.intentos}</td><td>{s.media ?? "—"}</td><td>{s.mejor ?? "—"}</td><td>{s.puntos}</td></tr>))}</tbody></table></section>
    <section className="card overflow-x-auto"><h2 className="text-xl font-extrabold">Preguntas más falladas</h2><ul className="mt-2 text-sm">{hard.map((h: any, i: number) => (<li key={i} className="border-b border-slate-100 py-1">{h.prompt} — <b>{h.fallos}</b> fallos de {h.total}</li>))}</ul></section>
    <section className="card overflow-x-auto"><h2 className="text-xl font-extrabold">Últimos exámenes</h2><table className="mt-2 w-full text-sm"><tbody>{rows.map((r: any, i: number) => (<tr key={i} className="border-b border-slate-100"><td className="py-1">{new Date(r.created_at).toLocaleString("es-ES")}</td><td>{r.name}</td><td>{r.scope === "module_final" ? "Final · " : ""}{r.title}</td><td className="font-bold">{Number(r.score_pct)}% ({r.correct}/{r.total})</td><td>{r.passed ? "✔" : "✘"}</td></tr>))}</tbody></table></section></div>);
}
