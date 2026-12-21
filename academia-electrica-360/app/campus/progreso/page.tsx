import { requireUser } from "@/lib/auth";
import { dashboard, lessonState } from "@/lib/progress";
import { accessibleCourses } from "@/lib/access";
import { q } from "@/lib/db";
import { BADGES } from "@/evaluaciones/gamification";
import { CHALLENGES } from "@/lib/challenges";
import { PageHeader, ProgressBar, Stat, fmtDate } from "@/components/ui";
import { Icon } from "@/components/Icon";

export const metadata = { title: "Mi progreso" };

export default async function Progreso() {
  const user = await requireUser();
  const d = await dashboard(user.id);
  const courses = await accessibleCourses(user);
  const mods = await q<any>(
    `SELECT m.id,m.title,m.position,c.title AS course,
       (SELECT count(*)::int FROM lessons l WHERE l.module_id=m.id AND l.status='published') AS published,
       (SELECT count(*)::int FROM lessons l WHERE l.module_id=m.id) AS total,
       (SELECT count(*)::int FROM lessons l JOIN lesson_progress p ON p.lesson_id=l.id AND p.user_id=$2 AND p.completed_at IS NOT NULL WHERE l.module_id=m.id AND l.status='published') AS completed
     FROM modules m JOIN courses c ON c.id=m.course_id WHERE c.id = ANY($1::int[]) ORDER BY c.id,m.position`, [courses.map((c: any) => c.id), user.id]);
  // Repaso recomendado: temas fallados en el ÚLTIMO intento de cada cuestionario no superado
  const last = await q<any>(`SELECT DISTINCT ON (a.quiz_id) a.quiz_id, a.passed, a.details, z.title FROM attempts a JOIN quizzes z ON z.id=a.quiz_id WHERE a.user_id=$1 ORDER BY a.quiz_id, a.created_at DESC`, [user.id]);
  const review = last.filter((l: any) => (l.details?.review ?? []).length).map((l: any) => ({ title: l.title, topics: l.details.review as string[] }));
  const earned = new Set(d.badges.map((b: any) => b.code));
  return (
    <div className="space-y-8">
      <PageHeader title="Mi progreso" subtitle="Datos reales guardados en tu cuenta: avance, puntuaciones, medallas y retos." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon="star" label="Experiencia" value={`${d.xp} XP`} hint={`Nivel ${d.level.level}: ${d.level.name}`} />
        <Stat icon="flame" label="Racha actual" value={`${d.streak} d`} />
        <Stat icon="exam" label="Puntuación media" value={d.avg === null ? "—" : `${Math.round(d.avg)} %`} />
        <Stat icon="clock" label="Horas de formación" value={`${d.hours} h`} />
      </div>
      <section><h2 className="mb-3 text-xl font-bold text-navy">Progreso por módulos</h2>
        <div className="space-y-3">{mods.map((m: any) => { const pct = m.published ? (m.completed / m.published) * 100 : 0; return (
          <div key={m.id} className="card !py-4"><div className="flex flex-wrap justify-between gap-2 text-sm"><span className="font-semibold text-navy">Módulo {m.position}. {m.title}</span><span className="text-slate">{m.published ? `${m.completed}/${m.published} publicadas completadas` : "Pendiente de producción"}</span></div>
            <div className="mt-2"><ProgressBar value={pct} tone="gold" label={m.title} /></div></div>); })}</div></section>
      <section className="grid gap-6 lg:grid-cols-2">
        <div><h2 className="mb-3 text-xl font-bold text-navy">Insignias</h2>
          <ul className="grid gap-3 sm:grid-cols-2">{BADGES.map((b) => <li key={b.code} className={`card flex items-center gap-3 !p-3 ${earned.has(b.code) ? "" : "opacity-50 grayscale"}`}><span className="rounded-full bg-gold p-2 text-navy"><Icon name={b.icon} size={18} /></span><div><div className="text-sm font-bold text-navy">{b.title}</div><div className="text-xs text-slate">{b.description}</div></div></li>)}</ul></div>
        <div><h2 className="mb-3 text-xl font-bold text-navy">Retos del laboratorio</h2>
          <ul className="space-y-2">{CHALLENGES.map((c) => { const ok = d.challenges.includes(c.id); return <li key={c.id} className="card flex items-center gap-3 !p-3"><span className={`flex h-6 w-6 items-center justify-center rounded-full ${ok ? "bg-ok text-white" : "border border-navy/30"}`}>{ok && <Icon name="check" size={14} />}</span><span className="text-sm font-medium text-navy">{c.title}</span></li>; })}</ul></div>
      </section>
      <section><h2 className="mb-3 text-xl font-bold text-navy">Recomendación de repaso</h2>
        {review.length === 0 ? <p className="card text-sm text-slate">Sin recomendaciones por ahora: no hay fallos pendientes de repasar en tus últimos intentos.</p> :
          <ul className="space-y-2">{review.map((r: any) => <li key={r.title} className="card !py-3 text-sm"><strong className="text-navy">{r.title}:</strong> repasa {r.topics.join(", ")}.</li>)}</ul>}</section>
      <section><h2 className="mb-3 text-xl font-bold text-navy">Historial de evaluaciones</h2>
        {d.history.length === 0 ? <p className="text-sm text-slate">Sin evaluaciones todavía.</p> : <div className="card overflow-x-auto !p-0"><table className="w-full text-sm"><thead className="bg-navy-50 text-left text-navy"><tr><th className="p-3">Evaluación</th><th className="p-3">Nota</th><th className="p-3">Resultado</th><th className="p-3">Fecha</th></tr></thead><tbody>{d.history.map((h: any) => <tr key={h.id} className="border-t border-navy/10"><td className="p-3">{h.title}</td><td className="p-3 font-semibold">{Math.round(h.percent)} %</td><td className="p-3">{h.passed ? "Superado" : "No superado"}</td><td className="p-3 text-slate">{fmtDate(h.created_at, true)}</td></tr>)}</tbody></table></div>}</section>
    </div>
  );
}
