import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { dashboard } from "@/lib/progress";
import { Avatar, ProgressBar, Stat, Notice, fmtDate } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { BADGES } from "@/evaluaciones/gamification";

export const metadata = { title: "Mi aprendizaje" };

export default async function Campus({ searchParams }: { searchParams: Promise<{ bienvenida?: string; denegado?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const d = await dashboard(user.id);
  const first = d.courses[0];
  const resume = d.last && !d.last.completed_at ? d.last : null;
  return (
    <div className="space-y-6">
      {sp.denegado && <Notice tone="warn" title="Acceso restringido">No tienes permisos para entrar en esa sección.</Notice>}
      {sp.bienvenida && <Notice tone="ok" title="¡Bienvenido a Academia Eléctrica 360!">Tu cuenta está creada. Empieza por la lección 1 y visita el laboratorio virtual cuando quieras.</Notice>}

      <section className="flex flex-wrap items-center gap-4 rounded-2xl bg-navy p-6 text-white">
        <Avatar name={user.name} avatar={user.avatar} size={64} />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-gold">Bienvenido de nuevo</p>
          <h1 className="truncate text-2xl font-extrabold sm:text-3xl">{user.name}</h1>
          <p className="text-sm text-white/70">Nivel declarado: <span className="capitalize">{user.level}</span> · Nivel {d.level.level}: {d.level.name}</p>
          <div className="mt-2 max-w-md"><div className="mb-1 flex justify-between text-xs text-white/70"><span>{d.xp} XP</span><span>{d.level.next ? `${d.level.xpToNext} XP para «${d.level.next.name}»` : "Nivel máximo"}</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full bg-gold" style={{ width: `${d.level.progress * 100}%` }} /></div></div>
        </div>
        <Link href={resume ? `/campus/lecciones/${resume.course_slug}/${resume.slug}` : "/campus/cursos"} className="btn-gold">{resume ? "Continuar aprendiendo" : "Empezar a aprender"}<Icon name="arrow" size={16} /></Link>
      </section>

      <section aria-label="Resumen" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon="clock" label="Horas de formación" value={`${d.hours} h`} hint="Tiempo de estudio registrado" />
        <Stat icon="exam" label="Puntuación media" value={d.avg === null ? "—" : `${Math.round(d.avg)} %`} hint="Mejor nota de cada examen" />
        <Stat icon="flame" label="Racha" value={`${d.streak} ${d.streak === 1 ? "día" : "días"}`} hint="Días consecutivos de estudio" />
        <Stat icon="trophy" label="Medallas" value={`${d.badges.length} / ${BADGES.length}`} hint="Insignias conseguidas" />
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="space-y-4 lg:col-span-2" aria-labelledby="h-cursos">
          <h2 id="h-cursos" className="text-xl font-bold text-navy">Mis cursos</h2>
          {d.courses.length === 0 && <div className="card text-sm text-slate">Todavía no tienes cursos activos. <Link className="font-semibold text-navy underline" href="/campus/cursos">Ver el catálogo</Link>.</div>}
          {d.courses.map((c: any) => {
            const pct = c.published ? (c.completed / c.published) * 100 : 0;
            return (
              <article key={c.id} className="card">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div><h3 className="text-lg font-bold text-navy">{c.title}</h3><p className="text-sm text-slate">{c.completed} de {c.published} lecciones publicadas completadas · temario producido: {c.published}/{c.total}</p></div>
                  <Link className="btn-primary" href={`/campus/cursos/${c.slug}`}>Abrir curso</Link>
                </div>
                <div className="mt-3 flex items-center gap-3"><div className="flex-1"><ProgressBar value={pct} label={`Avance en ${c.title}`} tone="gold" /></div><span className="w-12 text-right text-sm font-bold text-navy">{Math.round(pct)}%</span></div>
                {c.published < c.total && <p className="mt-2 text-xs text-slate">El resto de lecciones está pendiente de producción; el porcentaje se calcula sobre lo ya publicado.</p>}
              </article>);
          })}

          <h2 className="pt-2 text-xl font-bold text-navy">Próximas actividades</h2>
          {d.upcoming.length === 0 ? <div className="card text-sm text-slate">No tienes actividades pendientes.</div> :
            <ul className="space-y-2">{d.upcoming.map((u: any) => (
              <li key={u.id} className="card flex flex-wrap items-center justify-between gap-2 !py-3"><div><span className="chip mr-2">{u.kind === "exam" ? "Examen" : "Actividad"}</span><span className="font-medium text-navy">{u.title}</span><div className="text-xs text-slate">{u.lesson_title}</div></div>
                <Link className="btn-ghost" href={`/campus/examenes/${u.id}`}>Hacer ahora</Link></li>))}</ul>}

          <h2 className="pt-2 text-xl font-bold text-navy">Historial de evaluaciones</h2>
          {d.history.length === 0 ? <div className="card text-sm text-slate">Aún no has completado ninguna evaluación.</div> :
            <div className="card overflow-x-auto !p-0"><table className="w-full text-sm"><thead className="bg-navy-50 text-left text-navy"><tr><th className="p-3">Evaluación</th><th className="p-3">Nota</th><th className="p-3">Resultado</th><th className="p-3">Fecha</th></tr></thead>
              <tbody>{d.history.slice(0, 8).map((h: any) => <tr key={h.id} className="border-t border-navy/10"><td className="p-3">{h.title}</td><td className="p-3 font-semibold">{Math.round(h.percent)} %</td><td className="p-3"><span className={`chip ${h.passed ? "!bg-green-100 !text-ok" : "!bg-red-100 !text-bad"}`}>{h.passed ? "Superado" : "No superado"}</span></td><td className="p-3 text-slate">{fmtDate(h.created_at, true)}</td></tr>)}</tbody></table></div>}
        </section>

        <aside className="space-y-4" aria-label="Laboratorio y logros">
          <div className="card bg-gradient-to-br from-navy to-navy-600 text-white">
            <div className="mb-2 w-fit rounded-xl bg-white/10 p-2 text-gold"><Icon name="flask" /></div>
            <h2 className="text-lg font-bold">Laboratorio virtual</h2>
            <p className="mt-1 text-sm text-white/70">Monta circuitos, aplica la ley de Ohm y mide con el polímetro. Retos completados: {d.challenges.length} / 6.</p>
            <Link href="/campus/laboratorio" className="btn-gold mt-3">Entrar al laboratorio</Link>
          </div>
          <div className="card">
            <h2 className="mb-3 text-lg font-bold text-navy">Últimos logros</h2>
            {d.badges.length === 0 ? <p className="text-sm text-slate">Completa tu primera clase o reto para conseguir tu primera insignia.</p> :
              <ul className="space-y-3">{d.badges.slice(0, 5).map((b: any) => <li key={b.code} className="flex items-center gap-3"><span className="rounded-full bg-gold p-2 text-navy"><Icon name={b.icon} size={18} /></span><div><div className="text-sm font-bold text-navy">{b.title}</div><div className="text-xs text-slate">{b.description}</div></div></li>)}</ul>}
            <Link href="/campus/progreso" className="mt-3 inline-block text-sm font-semibold text-navy underline">Ver todo mi progreso</Link>
          </div>
          {first && <div className="card"><h2 className="mb-1 text-lg font-bold text-navy">Biblioteca</h2><p className="text-sm text-slate">Manual en PDF y presentación de la lección 1.</p><Link href="/campus/biblioteca" className="mt-2 inline-block text-sm font-semibold text-navy underline">Abrir biblioteca</Link></div>}
        </aside>
      </div>
    </div>
  );
}
