import Link from "next/link";
import { notFound } from "next/navigation";
import fs from "node:fs";
import path from "node:path";
import { getUser } from "@/lib/session";
import { q, q1 } from "@/lib/db";
import { getLesson, hasAccess, openLesson, publicActivity } from "@/lib/progress";
import { Markdown } from "@/lib/md";
import { SlideViewer } from "@/components/SlideViewer";
import { ActivityMatch } from "@/components/ActivityMatch";
import { CompleteButton } from "@/components/CompleteButton";
import { Cover } from "@/components/Cover";
import { NoiseHero } from "@/components/NoiseHero";

export const dynamic = "force-dynamic";
const slidesFor = (slug: string) => slug === "que-es-el-video-con-ia" ? JSON.parse(fs.readFileSync(path.join(process.cwd(), "content/leccion-1/slides.json"), "utf8")) : null;

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const u = (await getUser())!;
  const l = await getLesson(slug);
  if (!l) notFound();
  if (l.status !== "developed") return <div className="panel p-6"><h1 className="text-2xl font-bold">{l.title}</h1><p className="mt-2 text-ink2">Pendiente de producción. Todavía no hay contenido: no se rellena con material superficial.</p><Link className="btn mt-4" href="/campus/lecciones">Volver</Link></div>;
  if (!(await hasAccess(u.id, u.role, l.cid))) return <div className="panel p-6"><h1 className="text-2xl font-bold">{l.title}</h1><p className="mt-2 text-ink2">No tienes acceso a este curso todavía.</p></div>;
  await openLesson(u.id, l.id);
  const prog = await q1("SELECT * FROM lesson_progress WHERE user_id=$1 AND lesson_id=$2", [u.id, l.id]);
  const best = await q1("SELECT max(score)::float AS b FROM exam_attempts WHERE user_id=$1 AND lesson_id=$2", [u.id, l.id]);
  const next = await q1("SELECT slug, title, status FROM lessons WHERE course_id=$1 AND position>$2 ORDER BY position LIMIT 1", [l.course_id, l.position]);
  const slides = slidesFor(slug);
  const teacher = u.role !== "student";
  const files: [string, string, boolean][] = [
    ["manual-leccion-1.pdf", "Manual en PDF", false], ["presentacion-leccion-1.pptx", "Presentación PowerPoint", false], ["biblioteca-prompts-leccion-1.md", "Biblioteca de prompts (texto)", false],
    ["guion-profesor-leccion-1.pdf", "Guion del profesor (PDF)", true], ["narracion-leccion-1.md", "Texto de narración", true], ["solucionario-profesor-leccion-1.pdf", "Solucionario del profesor", true],
  ];
  const objectives: string[] = l.objectives ?? [];
  return (
    <article>
      <header className="mb-6 grid overflow-hidden border border-line bg-panel sm:grid-cols-[minmax(0,15rem)_1fr]">
        <Cover seed={l.slug} label="Lección 1" className="h-full min-h-32 w-full" />
        <div className="p-5"><p className="chip chip-cyan mb-2">{l.course_title}</p><h1 className="text-3xl font-bold sm:text-4xl">{l.title}</h1><p className="mt-1 text-sm text-ink2">Duración del vídeo: {l.duration_min}{l.updated_by ? ` · Actualizada ${new Date(l.updated_at).toLocaleDateString("es-ES")}` : ""}</p></div>
      </header>

      <section className="panel mb-6 p-5" aria-labelledby="obj"><h2 id="obj" className="mb-2 text-xl font-semibold text-cyan">Objetivos</h2>
        <p className="mb-2 text-sm text-ink2">Al terminar serás capaz de:</p><ul className="list-disc space-y-1 pl-5" data-testid="objectives">{objectives.map((o) => <li key={o}>{o}</li>)}</ul></section>

      <section className="mb-8" aria-labelledby="vid"><h2 id="vid" className="mb-3 text-xl font-semibold text-cyan">Vídeo</h2>
        {l.video_url ? (/\.(mp4|webm)(\?|$)/i.test(l.video_url) ? <video controls className="w-full border border-line" src={l.video_url} /> : <div className="aspect-video"><iframe className="h-full w-full border border-line" src={l.video_url} title={`Vídeo: ${l.title}`} allowFullScreen sandbox="allow-scripts allow-same-origin allow-presentation" /></div>) : (
          <div><NoiseHero />
            <p className="mt-3 border border-line bg-panel p-3 text-sm text-ink2"><b className="text-ink">Vídeo de la lección pendiente de producción.</b> El guion y el texto de narración (español de España) ya están listos y se pueden descargar abajo. Mientras tanto, la presentación y los apuntes cubren el mismo contenido. {teacher && <>Cuando exista, pega su URL en <Link className="text-cyan underline" href={`/admin/lecciones/${l.id}`}>administración</Link>.</>}</p></div>
        )}
      </section>

      {slides && <section className="mb-8" aria-labelledby="pres"><h2 id="pres" className="mb-3 text-xl font-semibold text-cyan">Presentación</h2><SlideViewer slides={slides} /></section>}

      <section className="mb-8" aria-labelledby="txt"><h2 id="txt" className="mb-1 text-xl font-semibold text-cyan">Apuntes</h2><div className="panel p-5 sm:p-7" data-testid="lesson-body"><Markdown text={l.body_md} /></div></section>

      <section className="mb-8" aria-labelledby="rec"><h2 id="rec" className="mb-3 text-xl font-semibold text-cyan">Recursos descargables</h2>
        <ul className="grid gap-2 sm:grid-cols-2">{files.filter(([, , t]) => !t || teacher).map(([f, n, t]) => <li key={f}><a className="panel flex items-center justify-between p-3 hover:border-cyan" href={`/api/descargas/${f}`} download>{n}{t && <span className="chip chip-coral">Profesorado</span>}<span className="text-cyan">⬇</span></a></li>)}</ul>
        <p className="mt-2 text-sm text-ink2">También tienes el <Link className="text-cyan underline" href="/campus/biblioteca">glosario y la biblioteca de prompts</Link> en la Biblioteca.</p></section>

      <section className="mb-8" aria-labelledby="act"><h2 id="act" className="mb-3 text-xl font-semibold text-cyan">Actividad: {l.activity?.title}</h2>
        <div className="panel p-5">{l.activity ? <ActivityMatch lessonId={l.id} activity={publicActivity(l.activity)} passed={!!prog?.activity_passed_at} /> : <p className="text-ink2">Sin actividad.</p>}</div></section>

      <section className="mb-8 grid gap-4 sm:grid-cols-2" aria-label="Práctica y examen">
        <div className="panel p-5"><h2 className="text-xl font-semibold text-cyan">Laboratorio</h2><p className="my-2 text-sm text-ink2">Construye tu primer prompt completo, revísalo y calcula tus créditos.</p><Link className="btn" href="/campus/laboratorio">Ir al laboratorio</Link></div>
        <div className="panel p-5"><h2 className="text-xl font-semibold text-cyan">Examen</h2><p className="my-2 text-sm text-ink2">10 preguntas con explicación. Se aprueba con 7 o más.{best?.b != null && <> Tu mejor nota: <b className="text-ink">{Number(best.b).toLocaleString("es-ES", { minimumFractionDigits: 1 })}</b>.</>}</p><Link className="btn btn-primary" href={`/campus/examen/${l.slug}`}>Hacer el examen</Link></div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
        <CompleteButton lessonId={l.id} activityPassed={!!prog?.activity_passed_at} completed={!!prog?.completed_at} />
        {next && (next.status === "developed" ? <Link className="btn btn-primary" href={`/campus/leccion/${next.slug}`} data-testid="next-lesson">Siguiente lección →</Link> : <span className="text-sm text-ink2" data-testid="next-lesson">Siguiente: «{next.title}» · <b>pendiente de producción</b></span>)}
      </footer>
    </article>
  );
}
