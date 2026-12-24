"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, FileText, Presentation, CheckCircle2, Circle, ArrowRight, BookOpenCheck } from "lucide-react";
import ActivityRunner from "./ActivityRunner";
import QuizRunner from "./quiz/QuizRunner";
import { DiagramByKey } from "./diagrams/Diagrams";

const TabiqueAnimation = dynamic(() => import("./three/TabiqueAnimation"), { ssr: false, loading: () => <div className="grid h-[460px] place-items-center rounded-xl bg-slate-200">Cargando animación 3D…</div> });

export interface LessonData {
  id: number; title: string; moduleTitle: string; modulePosition: number; duration: number | null; level: string; objectives: string[];
  content: any[]; glossary: Array<{ term: string; def: string }>; activity: any | null; animation: string | null; reviewStatus: string;
}
export interface Progress { animation_seen: boolean; reading_done: boolean; activity_done: boolean; completed: boolean }
export interface AssetLite { id: number; kind: string; title: string; size_bytes: string | number }

function Block({ b }: { b: any }) {
  switch (b.t) {
    case "h": return <h3>{b.text}</h3>;
    case "p": return <p>{b.text}</p>;
    case "ul": return <ul>{b.items.map((x: string, i: number) => (<li key={i}>{x}</li>))}</ul>;
    case "note": return <p className="rounded-lg border-l-4 border-sky-500 bg-sky-50 p-3">{b.text}</p>;
    case "warn": return <p className="rounded-lg border-l-4 border-[#F29B38] bg-amber-50 p-3 font-semibold">⚠️ {b.text}</p>;
    case "verify": return <p className="rounded-lg border-l-4 border-slate-400 bg-slate-100 p-3 text-sm text-slate-700">🔎 {b.text}</p>;
    case "diagram": return (<figure className="my-4 overflow-hidden rounded-xl border border-slate-200 bg-white"><DiagramByKey k={b.key} /><figcaption className="border-t border-slate-100 p-2 text-center text-sm text-slate-600">{b.caption}</figcaption></figure>);
    default: return null;
  }
}

const Step = ({ done, label }: { done: boolean; label: string }) => (
  <li className={`flex items-center gap-1.5 text-sm ${done ? "font-semibold text-emerald-700" : "text-slate-600"}`}>{done ? <CheckCircle2 size={16} /> : <Circle size={16} />}{label}</li>
);

export default function LessonClient({ lesson, progress, assets, nextId, sheet, quizPassed }: {
  lesson: LessonData; progress: Progress; assets: AssetLite[]; nextId: number | null; sheet: { sepMm: number | null; boardWmm: number | null; screwMm: number | null; verified: boolean; name: string } | null; quizPassed: boolean;
}) {
  const router = useRouter();
  const [p, setP] = useState(progress);
  const [passed, setPassed] = useState(quizPassed);
  const [showGlossary, setShowGlossary] = useState(false);
  const mark = async (event: "animation" | "reading") => {
    const r = await fetch("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lessonId: lesson.id, event }) });
    if (r.ok) { const j = await r.json(); setP(j.progress); router.refresh(); }
  };
  const pdf = assets.find((a) => a.kind === "pdf"), ppt = assets.find((a) => a.kind === "pptx"), video = assets.find((a) => a.kind === "video");
  const completed = p.completed || (p.reading_done && (!lesson.animation || p.animation_seen) && (!lesson.activity || p.activity_done) && passed);

  return (
    <article className="mx-auto max-w-4xl space-y-8">
      <header>
        <p className="text-sm font-bold uppercase tracking-widest text-[#d9811c]">Módulo {lesson.modulePosition} · {lesson.moduleTitle}</p>
        <h1 className="mt-1 text-3xl font-extrabold md:text-4xl" data-testid="lesson-title">{lesson.title}</h1>
        <p className="mt-1 text-sm text-slate-600">Nivel {lesson.level} · {lesson.duration} min {lesson.reviewStatus !== "revisada" && <span className="badge ml-2 bg-amber-100 text-amber-900">Contenido pendiente de revisión técnica</span>}</p>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1" aria-label="Pasos de la lección" data-testid="steps">
          {lesson.animation && <Step done={p.animation_seen} label="Animación" />}<Step done={p.reading_done} label="Lectura" />
          {lesson.activity && <Step done={p.activity_done} label="Actividad" />}<Step done={passed} label="Examen aprobado" />
          <li className={`text-sm font-bold ${completed ? "text-emerald-700" : "text-slate-400"}`}>{completed ? "✅ Lección completada" : ""}</li>
        </ul>
      </header>

      <section aria-labelledby="obj" className="card"><h2 id="obj" className="text-xl font-extrabold">Objetivos</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">{lesson.objectives.map((o, i) => (<li key={i}>{o}</li>))}</ul></section>

      {lesson.animation === "tabique" && (
        <section aria-labelledby="anim"><h2 id="anim" className="mb-2 text-xl font-extrabold">Animación 3D: construcción de un tabique PYL</h2>
          <TabiqueAnimation sepMm={sheet?.sepMm} boardWmm={sheet?.boardWmm} screwMm={sheet?.screwMm} onVisitedAll={() => { if (!p.animation_seen) mark("animation"); }} />
          <p className="mt-2 text-sm text-slate-600">Recorre las 12 escenas (con el reproductor o los botones numerados) para marcar la animación como vista. <Link className="font-bold underline" href="/campus/laboratorio/montaje">Practica en el laboratorio →</Link></p></section>
      )}

      <section aria-labelledby="exp"><h2 id="exp" className="mb-2 text-xl font-extrabold">Explicación escrita</h2>
        <div className="prose-p360 rounded-xl border border-slate-200 bg-white p-5">{lesson.content.map((b, i) => (<Block key={i} b={b} />))}
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
            <button className={`btn ${p.reading_done ? "btn-ghost" : "btn-primary"}`} onClick={() => mark("reading")} disabled={p.reading_done} data-testid="mark-reading"><BookOpenCheck size={18} />{p.reading_done ? "Lectura completada" : "He terminado de leer"}</button>
            <button className="btn btn-ghost" onClick={() => setShowGlossary((s) => !s)} aria-expanded={showGlossary}>Glosario ({lesson.glossary.length})</button>
          </div>
          {showGlossary && (<dl className="mt-3 grid gap-2 md:grid-cols-2">{lesson.glossary.map((g) => (<div key={g.term} className="rounded-lg bg-slate-50 p-2"><dt className="font-bold">{g.term}</dt><dd className="text-sm text-slate-700">{g.def}</dd></div>))}</dl>)}
        </div></section>

      {video && (
        <section aria-labelledby="vid" className="card"><h2 id="vid" className="text-xl font-extrabold">Vídeo de la lección</h2>
          <p className="mt-1 text-sm text-slate-600">Versión en vídeo de la animación, con narración y subtítulos. Narración con voz de IA; en algunas escenas solo hay subtítulos.</p>
          <video className="mt-3 w-full rounded-lg bg-black" controls preload="metadata" src={`/api/assets/${video.id}?inline=1`} data-testid="lesson-video" />
        </section>
      )}

      <section aria-labelledby="mat" className="card"><h2 id="mat" className="text-xl font-extrabold">Presentación y manual descargables</h2>
        <div className="mt-3 flex flex-wrap gap-3">
          {ppt ? (<a className="btn btn-dark" href={`/api/assets/${ppt.id}`} data-testid="dl-pptx"><Presentation size={18} />Descargar presentación (.pptx)</a>) : <span className="text-sm text-slate-500">Presentación no disponible.</span>}
          {pdf ? (<a className="btn btn-dark" href={`/api/assets/${pdf.id}`} data-testid="dl-pdf"><FileText size={18} />Descargar manual (.pdf)</a>) : <span className="text-sm text-slate-500">Manual no disponible.</span>}
          {assets.filter((a) => !["pdf", "pptx", "video"].includes(a.kind)).map((a) => (<a key={a.id} className="btn btn-ghost" href={`/api/assets/${a.id}`}><Download size={18} />{a.title}</a>))}
        </div></section>

      {lesson.activity && (
        <section aria-labelledby="act"><h2 id="act" className="mb-2 text-xl font-extrabold">{lesson.activity.title}</h2>
          <div className="card"><ActivityRunner lessonId={lesson.id} activity={lesson.activity} done={p.activity_done} onDone={() => { setP((x) => ({ ...x, activity_done: true })); router.refresh(); }} /></div></section>
      )}

      <section aria-labelledby="exam"><h2 id="exam" className="mb-2 text-xl font-extrabold">Examen de la lección</h2>
        <p className="mb-3 text-sm text-slate-600">Necesitas un 70 % para aprobar. Puedes repetirlo las veces que quieras; se guarda el historial.</p>
        <QuizRunner scope="lesson" id={lesson.id} onPassed={() => { setPassed(true); router.refresh(); }} /></section>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
        <Link href="/campus/curso/pladur-desde-cero" className="btn btn-ghost">← Volver al curso</Link>
        {nextId ? (<Link href={`/campus/leccion/${nextId}`} className="btn btn-primary" data-testid="next-lesson">Siguiente lección <ArrowRight size={18} /></Link>) : (<Link href="/campus/examenes" className="btn btn-primary">Ir al examen final del módulo <ArrowRight size={18} /></Link>)}
      </footer>
    </article>
  );
}
