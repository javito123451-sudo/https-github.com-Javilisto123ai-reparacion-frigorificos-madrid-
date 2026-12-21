import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth";
import { q, one } from "@/lib/db";
import { PageHeader } from "@/components/ui";
import { LessonForm, UploadVideo, UploadResource } from "@/components/admin/Forms";
import { removeVideoAction, deleteResourceAction, createQuizAction } from "@/app/actions/admin";

export default async function AdminLesson({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("content.manage");
  const { id } = await params;
  const l = await one<any>("SELECT l.*, m.course_id, m.title AS module_title, c.slug AS course_slug FROM lessons l JOIN modules m ON m.id=l.module_id JOIN courses c ON c.id=m.course_id WHERE l.id=$1", [Number(id) || 0]);
  if (!l) notFound();
  const resources = await q<any>("SELECT * FROM resources WHERE lesson_id=$1 ORDER BY id", [l.id]);
  const quizzes = await q<any>("SELECT z.*, (SELECT count(*)::int FROM questions WHERE quiz_id=z.id) AS n FROM quizzes z WHERE lesson_id=$1 ORDER BY kind", [l.id]);
  const glossaryText = (l.glossary as any[]).map((g) => `${g.term}: ${g.definition}`).join("\n");
  return (
    <div className="space-y-6">
      <PageHeader title={l.title} subtitle={`Curso: ${l.module_title} · edita contenidos, vídeo, recursos y evaluaciones.`} actions={l.status === "published" ? <Link className="btn-ghost" href={`/campus/lecciones/${l.course_slug}/${l.slug}`}>Ver como alumno</Link> : undefined} />
      <p><Link className="text-sm text-navy underline" href={`/admin/cursos/${l.course_id}`}>← Volver al curso</Link></p>
      <LessonForm l={l} slidesJson={JSON.stringify(l.slides, null, 1)} glossaryText={glossaryText} />
      <section className="card space-y-3"><h2 className="text-lg font-bold text-navy">Vídeo de la clase</h2>
        {l.video_file ? <div className="flex items-center gap-3 text-sm"><span className="chip !bg-green-100 !text-ok">Vídeo subido</span><form action={removeVideoAction}><input type="hidden" name="lesson_id" value={l.id} /><button className="btn-danger !py-1">Quitar vídeo</button></form></div> : <p className="text-sm text-slate">Sin vídeo subido: los alumnos ven la clase narrada en presentación.</p>}
        <UploadVideo lessonId={l.id} /></section>
      <section className="card space-y-3"><h2 className="text-lg font-bold text-navy">Recursos descargables (PDF, PowerPoint)</h2>
        <ul className="divide-y divide-navy/10 text-sm">{resources.map((r: any) => <li key={r.id} className="flex items-center justify-between gap-2 py-2"><span>{r.title} <span className="chip">{r.kind}</span>{r.staff_only && <span className="chip ml-1 !bg-gold-100 !text-gold-700">solo docentes</span>}</span><span className="flex gap-2"><a className="btn-ghost !py-1" href={`/api/resources/${r.id}`}>Descargar</a><form action={deleteResourceAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="lesson_id" value={l.id} /><button className="btn-danger !py-1">Quitar</button></form></span></li>)}</ul>
        <UploadResource lessonId={l.id} /></section>
      <section className="card space-y-3"><h2 className="text-lg font-bold text-navy">Actividad y examen</h2>
        {(["activity", "exam"] as const).map((k) => { const z = quizzes.find((x: any) => x.kind === k); return (
          <div key={k} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-navy/10 p-3 text-sm"><div><strong className="text-navy">{k === "exam" ? "Examen" : "Actividad"}</strong>{z ? <> · {z.n} preguntas · {z.published ? <span className="font-semibold text-ok">publicado</span> : <span className="font-semibold text-gold-700">sin publicar</span>}</> : " · no creado"}</div>
            {z ? <Link className="btn-primary" href={`/admin/cuestionarios/${z.id}`}>Configurar y editar preguntas</Link> : <form action={createQuizAction}><input type="hidden" name="lesson_id" value={l.id} /><input type="hidden" name="kind" value={k} /><button className="btn-ghost">Crear {k === "exam" ? "examen" : "actividad"}</button></form>}</div>); })}</section>
    </div>
  );
}
