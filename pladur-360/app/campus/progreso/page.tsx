import { requirePageUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { courseProgress, getCourse, courseTree } from "@/lib/data";
import { gamificationState } from "@/lib/gamification";
export const metadata = { title: "Mi progreso" };
export const dynamic = "force-dynamic";
export default async function Progreso() {
  const user = await requirePageUser();
  const c = await getCourse();
  const prog = c ? await courseProgress(c.id, user.id) : { total: 0, done: 0, pct: 0 };
  const tree = c ? await courseTree(c.id, user.id) : [];
  const g = await gamificationState(user.id);
  const attempts = await query<any>(`SELECT a.id,a.scope,a.score_pct,a.correct,a.total,a.passed,a.created_at,COALESCE(l.title,m.title) title FROM quiz_attempts a LEFT JOIN lessons l ON l.id=a.lesson_id LEFT JOIN modules m ON m.id=a.module_id WHERE a.user_id=$1 ORDER BY a.created_at DESC LIMIT 30`, [user.id]);
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <h1 className="text-3xl font-extrabold">Mi progreso</h1>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="card"><p className="text-sm text-slate-600">Lecciones completadas</p><p className="text-3xl font-extrabold" data-testid="prog-lessons">{prog.done}/{prog.total}</p><div className="mt-2 h-2.5 rounded-full bg-slate-200"><div className="h-2.5 rounded-full bg-[#F29B38]" style={{ width: `${prog.pct}%` }} /></div></div>
        <div className="card"><p className="text-sm text-slate-600">Puntos</p><p className="text-3xl font-extrabold" data-testid="prog-points">{g.points}</p><p className="text-sm">Nivel {g.level.n} · {g.level.name}{g.level.next ? ` (faltan ${g.level.toNext} para ${g.level.next.name})` : ""}</p></div>
        <div className="card"><p className="text-sm text-slate-600">Exámenes realizados</p><p className="text-3xl font-extrabold">{attempts.length}</p><p className="text-sm">Aprobados: {attempts.filter((a: any) => a.passed).length}</p></div>
      </div>
      <section className="card"><h2 className="text-xl font-extrabold">Insignias</h2>
        <ul className="mt-3 grid gap-2 md:grid-cols-3">{g.badges.map((b) => (<li key={b.key} className={`rounded-lg border p-3 ${b.earned ? "border-[#F29B38] bg-amber-50" : "border-slate-200 opacity-60"}`}><p className="font-bold">{b.earned ? "🏅" : "🔒"} {b.name}</p><p className="text-xs text-slate-600">{b.desc}</p></li>))}</ul></section>
      <section className="card"><h2 className="text-xl font-extrabold">Lecciones</h2>
        {tree.filter((m) => m.status === "disponible").map((m) => (<div key={m.id}><p className="mt-2 font-bold">Módulo {m.position}</p><ul className="text-sm">{m.lessons.map((l) => (<li key={l.id} className="py-0.5">{l.completed ? "✅" : "⬜"} {l.title}</li>))}</ul></div>))}</section>
      <section className="card overflow-x-auto"><h2 className="text-xl font-extrabold">Historial de exámenes</h2>
        {attempts.length ? (<table className="mt-2 w-full text-sm"><thead><tr className="border-b text-left"><th className="py-1">Fecha</th><th>Examen</th><th>Nota</th><th>Resultado</th></tr></thead><tbody>{attempts.map((a: any) => (<tr key={a.id} className="border-b border-slate-100"><td className="py-1">{new Date(a.created_at).toLocaleString("es-ES")}</td><td>{a.scope === "module_final" ? "Final · " : ""}{a.title}</td><td className="font-bold">{Number(a.score_pct)}% ({a.correct}/{a.total})</td><td>{a.passed ? "✔ Aprobado" : "✘ No aprobado"}</td></tr>))}</tbody></table>) : <p className="mt-2 text-sm text-slate-500">Aún no has hecho ningún examen.</p>}</section>
      <section className="card"><h2 className="text-xl font-extrabold">Últimos puntos</h2><ul className="mt-2 text-sm">{g.ledger.map((l, i) => (<li key={i} className="flex justify-between border-b border-slate-100 py-1"><span>{l.label}</span><b>+{l.points}</b></li>))}</ul></section>
    </div>
  );
}
