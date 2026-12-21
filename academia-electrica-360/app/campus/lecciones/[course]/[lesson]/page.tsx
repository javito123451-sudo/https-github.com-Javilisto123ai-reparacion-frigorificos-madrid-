import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { isStaff } from "@/lib/permissions";
import { lessonFull, isEnrolled, lessonQuizzes, nextPublishedLesson } from "@/lib/content";
import { lessonState } from "@/lib/progress";
import { publicQuestions, attemptsUsed } from "@/lib/quiz";
import { attemptsLeft } from "@/evaluaciones/engine";
import { q } from "@/lib/db";
import { ClassPlayer } from "@/components/lesson/ClassPlayer";
import { NotesButton } from "@/components/lesson/NotesButton";
import { QuizRunner } from "@/components/quiz/QuizRunner";
import { Markdown } from "@/components/Markdown";
import { Notice } from "@/components/ui";
import { Icon } from "@/components/Icon";

export async function generateMetadata({ params }: { params: Promise<{ course: string; lesson: string }> }) {
  const p = await params; const l = await lessonFull(p.course, p.lesson); return { title: l?.title ?? "Lección" };
}

export default async function LessonPage({ params }: { params: Promise<{ course: string; lesson: string }> }) {
  const p = await params;
  const user = await requireUser();
  const lesson = await lessonFull(p.course, p.lesson);
  if (!lesson) notFound();
  const staff = isStaff(user.role);
  if (lesson.status !== "published" && !staff) redirect(`/campus/cursos/${p.course}`);
  if (!staff && !(await isEnrolled(user.id, lesson.course_id))) redirect(`/campus/cursos/${p.course}`);

  const st = await lessonState(user.id, lesson.id);
  const quizzes = await lessonQuizzes(lesson.id);
  const act = quizzes.find((z) => z.kind === "activity" && z.published);
  const exam = quizzes.find((z) => z.kind === "exam" && z.published);
  const actQs = act ? await publicQuestions(act.id) : [];
  const actLeft = act ? attemptsLeft(act.max_attempts, await attemptsUsed(user.id, act.id)) : null;
  const examUsed = exam ? await attemptsUsed(user.id, exam.id) : 0;
  const resources = await q<any>("SELECT id,title,kind FROM resources WHERE lesson_id=$1 AND ($2 OR NOT staff_only) ORDER BY id", [lesson.id, staff]);
  const { next, nextPublished } = await nextPublishedLesson(lesson.course_id, lesson.id);
  const videoSrc = lesson.video_file ? `/api/media/${lesson.id}` : lesson.video_url;

  const Check = ({ ok, label }: { ok: boolean; label: string }) => (
    <li className="flex items-center gap-2 text-sm"><span className={`flex h-5 w-5 items-center justify-center rounded-full ${ok ? "bg-ok text-white" : "border border-navy/30 text-transparent"}`}><Icon name="check" size={12} /></span><span className={ok ? "text-ok" : ""}>{label}</span></li>);

  return (
    <article className="space-y-8">
      <nav aria-label="Ruta" className="text-sm text-slate"><Link href="/campus/cursos" className="underline">Cursos</Link> / <Link href={`/campus/cursos/${lesson.course_slug}`} className="underline">{lesson.course_title}</Link> / Módulo {lesson.module_position}</nav>
      <header>
        <p className="text-sm font-semibold text-gold-700">Módulo {lesson.module_position} · {lesson.module_title}</p>
        <h1 className="text-3xl font-extrabold text-navy">Lección: {lesson.title}</h1>
        <div className="mt-3 h-1 w-16 rounded bg-gold" />
        <p className="mt-3 text-sm text-slate">Duración de la clase: {lesson.duration_min} min · Formación teórica y educativa.</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <section aria-labelledby="h-obj" className="card lg:col-span-2"><h2 id="h-obj" className="mb-3 text-lg font-bold text-navy">1 · Objetivos de la lección</h2>
          <ul className="grid gap-2 sm:grid-cols-2">{(lesson.objectives as string[]).map((o) => <li key={o} className="flex gap-2 text-sm"><Icon name="check" size={16} className="mt-0.5 shrink-0 text-gold-700" />{o}</li>)}</ul></section>
        <aside className="card" aria-labelledby="h-crit"><h2 id="h-crit" className="mb-3 text-lg font-bold text-navy">Para completar la lección</h2>
          <ul className="space-y-2"><Check ok={st.classViewed} label="Recorrer la clase completa" /><Check ok={st.activityPassed && st.hasActivity} label="Superar la actividad (≥ 60 %)" /><Check ok={st.examPassed} label="Aprobar el examen (≥ 70 %)" /></ul>
          {st.completedAt ? <p className="mt-3 rounded-lg bg-green-50 p-2 text-sm font-semibold text-ok">¡Lección completada!</p> : <p className="mt-3 text-xs text-slate">Abrir la lección no la completa: se verifica en el servidor.</p>}</aside>
      </div>

      <section aria-labelledby="h-video"><h2 id="h-video" className="mb-3 text-lg font-bold text-navy">2 · Clase en vídeo</h2>
        <ClassPlayer lessonId={lesson.id} slides={lesson.slides as any} videoSrc={videoSrc} alreadyViewed={st.classViewed} preview={staff} />
        {!videoSrc && <p className="mt-2 text-xs text-slate">La clase se presenta como presentación narrada. El vídeo grabado por el profesor está pendiente de producción; cuando se suba aparecerá aquí.</p>}</section>

      <section id="apuntes" aria-labelledby="h-apuntes"><div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h2 id="h-apuntes" className="text-lg font-bold text-navy">3 · Apuntes</h2><NotesButton lessonId={lesson.id} done={st.notesRead} preview={staff} /></div>
        <div className="card"><Markdown source={lesson.content_md} /></div>
        {(lesson.glossary as any[]).length > 0 && <details className="card mt-4"><summary className="cursor-pointer font-bold text-navy">Glosario de la lección ({(lesson.glossary as any[]).length} términos)</summary>
          <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">{(lesson.glossary as any[]).map((g) => <div key={g.term}><dt className="font-semibold text-navy">{g.term}</dt><dd className="text-sm text-slate">{g.definition}</dd></div>)}</dl></details>}</section>

      <section aria-labelledby="h-rec"><h2 id="h-rec" className="mb-3 text-lg font-bold text-navy">4 · Recursos descargables</h2>
        <ul className="grid gap-3 sm:grid-cols-2">{resources.map((r: any) => <li key={r.id}><a className="card flex items-center gap-3 !p-4 hover:shadow-md" href={`/api/resources/${r.id}`}><span className="rounded-xl bg-navy p-2.5 text-gold"><Icon name="download" /></span><span className="font-medium text-navy">{r.title}</span></a></li>)}</ul>
        <p className="mt-2 text-sm"><Link className="font-semibold text-navy underline" href="/campus/laboratorio">Practica en el laboratorio virtual →</Link></p></section>

      {act && <section id="actividad" aria-labelledby="h-act"><h2 id="h-act" className="mb-1 text-lg font-bold text-navy">5 · Actividad interactiva</h2><p className="mb-3 text-sm text-slate">{act.intro}</p>
        <QuizRunner quizId={act.id} kind="activity" passPercent={act.pass_percent} questions={actQs as any} attemptsLeft={actLeft} maxAttempts={act.max_attempts} preview={staff} /></section>}

      {exam && <section id="examen" aria-labelledby="h-exam"><h2 id="h-exam" className="mb-3 text-lg font-bold text-navy">6 · Examen</h2>
        <div className="card flex flex-wrap items-center justify-between gap-4"><div><div className="font-bold text-navy">{exam.title}</div><p className="text-sm text-slate">{exam.intro}</p>
          <p className="mt-1 text-xs text-slate">Intentos usados: {examUsed}{exam.max_attempts ? ` de ${exam.max_attempts}` : ""}{st.bestExam !== null && ` · Mejor nota: ${Math.round(st.bestExam)} %`}</p></div>
          <Link href={`/campus/examenes/${exam.id}`} className="btn-primary">{st.examPassed ? "Repasar examen" : examUsed ? "Nuevo intento" : "Empezar examen"}</Link></div></section>}

      <section aria-labelledby="h-sig" className="flex flex-wrap items-center justify-between gap-3 border-t border-navy/10 pt-6"><h2 id="h-sig" className="sr-only">Siguiente lección</h2>
        {nextPublished ? <Link href={`/campus/lecciones/${lesson.course_slug}/${nextPublished.slug}`} className="btn-gold">Siguiente lección: {nextPublished.title}<Icon name="arrow" size={16} /></Link> :
          <div className="text-sm text-slate"><button className="btn-gold" disabled>Siguiente lección<Icon name="arrow" size={16} /></button><p className="mt-2">{next ? <>Próxima: «{next.title}» — <strong>pendiente de producción</strong>.</> : "Has llegado al final del temario publicado."}</p></div>}
        <Link href={`/campus/cursos/${lesson.course_slug}`} className="btn-ghost">Volver al curso</Link></section>
    </article>
  );
}
