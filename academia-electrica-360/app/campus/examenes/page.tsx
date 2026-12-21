import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { accessibleCourses } from "@/lib/access";
import { q } from "@/lib/db";
import { PageHeader, EmptyState, fmtDate } from "@/components/ui";

export const metadata = { title: "Exámenes" };

export default async function Examenes() {
  const user = await requireUser();
  const courses = await accessibleCourses(user);
  const ids = courses.map((c: any) => c.id);
  const quizzes = await q<any>(
    `SELECT z.id,z.kind,z.title,z.pass_percent,z.max_attempts,l.title AS lesson,
       (SELECT count(*)::int FROM attempts a WHERE a.quiz_id=z.id AND a.user_id=$2) AS used,
       (SELECT max(percent) FROM attempts a WHERE a.quiz_id=z.id AND a.user_id=$2) AS best,
       COALESCE((SELECT bool_or(passed) FROM attempts a WHERE a.quiz_id=z.id AND a.user_id=$2), false) AS passed
     FROM quizzes z LEFT JOIN lessons l ON l.id=z.lesson_id LEFT JOIN modules m ON m.id=l.module_id
     WHERE z.published AND COALESCE(z.course_id, m.course_id) = ANY($1::int[]) AND (z.lesson_id IS NULL OR l.status='published')
     ORDER BY z.kind DESC, z.id`, [ids, user.id]);
  const history = await q<any>(`SELECT a.id,a.percent,a.passed,a.score,a.max_score,a.created_at,z.title,z.kind FROM attempts a JOIN quizzes z ON z.id=a.quiz_id WHERE a.user_id=$1 ORDER BY a.created_at DESC LIMIT 50`, [user.id]);
  return (
    <div className="space-y-8">
      <PageHeader title="Exámenes y actividades" subtitle="Corrección automática con explicación de cada respuesta. Cuenta tu mejor nota." />
      {quizzes.length === 0 ? <EmptyState title="Sin evaluaciones disponibles">Se mostrarán cuando tengas un curso activo con evaluaciones publicadas.</EmptyState> :
        <div className="grid gap-4 sm:grid-cols-2">{quizzes.map((z: any) => (
          <div key={z.id} className="card"><div className="flex items-start justify-between gap-2"><span className="chip">{z.kind === "exam" ? "Examen" : z.kind === "final" ? "Examen final" : "Actividad"}</span>{z.passed && <span className="chip !bg-green-100 !text-ok">Superado</span>}</div>
            <h2 className="mt-2 font-bold text-navy">{z.title}</h2><p className="text-xs text-slate">{z.lesson}</p>
            <p className="mt-2 text-sm text-slate">Nota mínima: {z.pass_percent} % · Intentos: {z.used}{z.max_attempts ? ` / ${z.max_attempts}` : " (ilimitados)"} · Mejor nota: {z.best === null ? "—" : `${Math.round(z.best)} %`}</p>
            <Link href={`/campus/examenes/${z.id}`} className="btn-primary mt-3">{z.used ? "Intentar de nuevo" : "Comenzar"}</Link></div>))}</div>}
      <section><h2 className="mb-3 text-xl font-bold text-navy">Historial</h2>
        {history.length === 0 ? <p className="text-sm text-slate">Sin intentos todavía.</p> :
          <div className="card overflow-x-auto !p-0"><table className="w-full text-sm"><thead className="bg-navy-50 text-left text-navy"><tr><th className="p-3">Evaluación</th><th className="p-3">Puntos</th><th className="p-3">Nota</th><th className="p-3">Resultado</th><th className="p-3">Fecha</th></tr></thead>
            <tbody>{history.map((h: any) => <tr key={h.id} className="border-t border-navy/10"><td className="p-3">{h.title}</td><td className="p-3">{h.score}/{h.max_score}</td><td className="p-3 font-semibold">{Math.round(h.percent)} %</td><td className="p-3"><span className={`chip ${h.passed ? "!bg-green-100 !text-ok" : "!bg-red-100 !text-bad"}`}>{h.passed ? "Superado" : "No superado"}</span></td><td className="p-3 text-slate">{fmtDate(h.created_at, true)}</td></tr>)}</tbody></table></div>}</section>
    </div>
  );
}
