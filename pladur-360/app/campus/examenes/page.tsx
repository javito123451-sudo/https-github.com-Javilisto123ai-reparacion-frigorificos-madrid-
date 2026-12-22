import Link from "next/link";
import { query } from "@/lib/db";
import { requirePageUser } from "@/lib/auth";
export const metadata = { title: "Exámenes" };
export const dynamic = "force-dynamic";
export default async function Examenes() {
  const user = await requirePageUser();
  const lessons = await query<any>(`SELECT l.id,l.title,m.position mpos,
      (SELECT count(*) FROM questions q WHERE q.lesson_id=l.id) nq,
      (SELECT max(score_pct) FROM quiz_attempts a WHERE a.lesson_id=l.id AND a.user_id=$1 AND a.scope='lesson') best,
      (SELECT count(*) FROM quiz_attempts a WHERE a.lesson_id=l.id AND a.user_id=$1 AND a.scope='lesson') att
    FROM lessons l JOIN modules m ON m.id=l.module_id WHERE l.published ORDER BY m.position,l.position`, [user.id]);
  const finals = await query<any>(`SELECT m.id,m.title,m.position,(SELECT count(*) FROM questions q WHERE q.module_id=m.id AND q.scope='module_final') nq,
      (SELECT max(score_pct) FROM quiz_attempts a WHERE a.module_id=m.id AND a.user_id=$1 AND a.scope='module_final') best,
      (SELECT count(*) FROM quiz_attempts a WHERE a.module_id=m.id AND a.user_id=$1 AND a.scope='module_final') att
    FROM modules m WHERE m.status='disponible' ORDER BY m.position`, [user.id]);
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="text-3xl font-extrabold">Exámenes</h1>
      <section className="card"><h2 className="text-xl font-extrabold">Exámenes finales de módulo</h2>
        {finals.map((m) => (<div key={m.id} className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-3">
          <div><p className="font-bold">Módulo {m.position}: {m.title}</p><p className="text-sm text-slate-600">{m.nq} preguntas · {m.att} intento(s){m.best !== null && <> · mejor nota <b>{Number(m.best)}%</b></>}</p></div>
          <Link href={`/campus/examen/module_final/${m.id}`} className="btn btn-primary">{m.att ? "Repetir" : "Empezar"}</Link></div>))}</section>
      <section className="card"><h2 className="text-xl font-extrabold">Exámenes de lección</h2>
        {lessons.map((l) => (<div key={l.id} className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-3">
          <div><p className="font-bold">{l.title}</p><p className="text-sm text-slate-600">{l.nq} preguntas · {l.att} intento(s){l.best !== null && <> · mejor nota <b>{Number(l.best)}%</b></>}</p></div>
          <Link href={`/campus/leccion/${l.id}#exam`} className="btn btn-ghost">Ir a la lección</Link></div>))}</section>
    </div>
  );
}
