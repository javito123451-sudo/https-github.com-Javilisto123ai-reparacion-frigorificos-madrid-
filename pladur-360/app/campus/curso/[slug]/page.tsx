import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Lock, Clock } from "lucide-react";
import { courseTree, getCourse, courseProgress } from "@/lib/data";
import { hasCourseAccess, requirePageUser } from "@/lib/auth";
import { Cover } from "@/components/brand/Brand";

export default async function CursoPage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requirePageUser();
  const { slug } = await params;
  const c = await getCourse(slug);
  if (!c) notFound();
  if (!(await hasCourseAccess(user, c.id))) return <p className="card">No tienes acceso a este curso.</p>;
  const tree = await courseTree(c.id, user.id);
  const prog = await courseProgress(c.id, user.id);
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div><h1 className="text-3xl font-extrabold">{c.title}</h1><p className="text-slate-600">{c.description}</p>
        <p className="mt-2 text-sm font-bold">{prog.done}/{prog.total} lecciones disponibles completadas ({prog.pct}%)</p></div>
      {tree.map((m) => (
        <section key={m.id} className="card overflow-hidden p-0">
          <div className="grid md:grid-cols-[220px_1fr]">
            <div className="hidden md:block"><Cover kicker={`Módulo ${m.position}`} title={m.title} number={String(m.position)} width={220} height={124} /></div>
            <div className="p-4">
              <div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-extrabold">Módulo {m.position} · {m.title}</h2>
                <span className={`badge ${m.status === "disponible" ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}`}>{m.status === "disponible" ? "Disponible" : "Próximamente"}</span></div>
              <p className="text-sm text-slate-600">{m.summary}</p>
              {m.status === "disponible" && (<p className="mt-2"><Link href={`/campus/examen/module_final/${m.id}`} className="text-sm font-bold underline">Examen final del módulo →</Link></p>)}
            </div>
          </div>
          <ul className="divide-y divide-slate-100 border-t border-slate-100">
            {m.lessons.map((l) => (
              <li key={l.id} className="flex items-center gap-3 px-4 py-2.5">
                <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${l.completed ? "bg-emerald-500 text-white" : l.published ? "bg-[#F29B38] text-[#182B3A]" : "bg-slate-200 text-slate-500"}`}>
                  {l.completed ? <Check size={14} /> : l.published ? l.position : <Lock size={12} />}</span>
                {l.published ? (<Link href={`/campus/leccion/${l.id}`} className="flex-1 font-semibold hover:underline">{l.title}</Link>) : (<span className="flex-1 text-slate-500">{l.title}</span>)}
                {l.published ? (<span className="flex items-center gap-1 text-xs text-slate-500"><Clock size={12} />{l.duration_min} min</span>) : (<span className="text-xs text-slate-400">Próximamente</span>)}
              </li>))}
          </ul>
        </section>))}
    </div>
  );
}
