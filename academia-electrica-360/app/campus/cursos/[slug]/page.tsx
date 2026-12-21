import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { isStaff } from "@/lib/permissions";
import { courseBySlug, courseTree, isEnrolled } from "@/lib/content";
import { q } from "@/lib/db";
import { PageHeader, Cover, ProgressBar, Notice } from "@/components/ui";
import { Icon } from "@/components/Icon";

export default async function CursoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await requireUser();
  const course = await courseBySlug(slug);
  if (!course || (!course.published && !isStaff(user.role))) notFound();
  const enrolled = isStaff(user.role) || (await isEnrolled(user.id, course.id));
  const tree = (await courseTree(course.id))!;
  const done = new Set((await q<{ lesson_id: number }>("SELECT lesson_id FROM lesson_progress WHERE user_id=$1 AND completed_at IS NOT NULL", [user.id])).map((r) => r.lesson_id));
  const lessons = tree.modules.flatMap((m) => m.lessons);
  const pub = lessons.filter((l) => l.status === "published");
  const completed = pub.filter((l) => done.has(l.id)).length;
  const pct = pub.length ? (completed / pub.length) * 100 : 0;
  return (
    <div className="space-y-6">
      <PageHeader title={course.title} subtitle={course.summary} />
      {!enrolled && <Notice tone="warn" title="Acceso bloqueado">No tienes una matrícula activa en este curso. El acceso se activa con la compra en Hotmart (usa el mismo correo con el que te registraste).{process.env.HOTMART_CHECKOUT_URL && <> <a className="font-semibold underline" href={process.env.HOTMART_CHECKOUT_URL}>Comprar acceso</a></>}</Notice>}
      <div className="card"><div className="flex items-center gap-4"><div className="flex-1"><ProgressBar value={pct} tone="gold" label="Avance del curso" /></div><span className="font-bold text-navy">{Math.round(pct)}%</span></div>
        <p className="mt-2 text-xs text-slate">{completed} de {pub.length} lecciones publicadas completadas · {pub.length} de {lessons.length} lecciones del temario están producidas.</p></div>
      <div className="space-y-4">
        {tree.modules.map((m, mi) => (
          <section key={m.id} className="card !p-0 overflow-hidden">
            <div className="grid gap-4 p-5 sm:grid-cols-[200px_1fr]">
              <Cover label={`Módulo ${m.position}`} title={m.title} variant={mi} />
              <div><h2 className="text-lg font-bold text-navy">Módulo {m.position}. {m.title}</h2><p className="text-sm text-slate">{m.summary}</p>
                <ul className="mt-3 divide-y divide-navy/10">{m.lessons.map((l) => {
                  const ok = l.status === "published";
                  const inner = (<><span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${done.has(l.id) ? "bg-ok text-white" : ok ? "bg-navy text-gold" : "bg-navy-50 text-slate"}`}>{done.has(l.id) ? <Icon name="check" size={14} /> : ok ? <Icon name="play" size={12} /> : <Icon name="lock" size={12} />}</span>
                    <span className={`flex-1 text-sm ${ok ? "font-semibold text-navy" : "text-slate"}`}>{m.position}.{l.position} {l.title}</span>
                    <span className={`chip ${ok ? (done.has(l.id) ? "!bg-green-100 !text-ok" : "") : "!bg-gold-100 !text-gold-700"}`}>{ok ? (done.has(l.id) ? "Completada" : `${l.duration_min} min`) : "Pendiente de producción"}</span></>);
                  return <li key={l.id}>{ok && enrolled ? <Link href={`/campus/lecciones/${course.slug}/${l.slug}`} className="flex items-center gap-3 py-2.5 hover:bg-navy-50">{inner}</Link> : <div className="flex items-center gap-3 py-2.5">{inner}</div>}</li>;
                })}</ul></div>
            </div>
          </section>))}
      </div>
    </div>
  );
}
