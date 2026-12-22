import { notFound } from "next/navigation";
import LessonClient from "@/components/LessonClient";
import { hasCourseAccess, requirePageUser } from "@/lib/auth";
import { ensureProgressRow, getLesson, lessonQuizState, nextLessonId } from "@/lib/data";
import { one, query } from "@/lib/db";
import type { SystemSheetParams } from "@/lib/sheets";

export const dynamic = "force-dynamic";
export default async function LeccionPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePageUser();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const l = await getLesson(id);
  if (!l) notFound();
  if (!(await hasCourseAccess(user, l.course_id))) return <p className="card">No tienes acceso a este curso.</p>;
  if (!l.published) return <p className="card">Esta lección todavía no está disponible. Se publicará cuando su contenido esté terminado y revisado.</p>;
  await ensureProgressRow(user.id, l.id);
  const p = (await one<any>("SELECT animation_seen,reading_done,activity_done,completed FROM lesson_progress WHERE user_id=$1 AND lesson_id=$2", [user.id, l.id]))!;
  const assets = await query<any>("SELECT id,kind,title,size_bytes FROM lesson_assets WHERE lesson_id=$1 ORDER BY id", [l.id]);
  const q = await lessonQuizState(l.id, user.id);
  const next = await nextLessonId(l.id);
  const s = await one<{ name: string; verified: boolean; params: SystemSheetParams }>("SELECT name,verified,params FROM system_sheets WHERE slug='demo-tabique-1x1'");
  const activity = l.activity ? { ...l.activity, questions: l.activity.questions.map((x: any) => ({ id: x.id, type: x.type, prompt: x.prompt, payload: x.payload })) } : null;
  return (
    <LessonClient
      lesson={{ id: l.id, title: l.title, moduleTitle: l.module_title, modulePosition: l.module_position, duration: l.duration_min, level: l.level, objectives: l.objectives,
        content: l.content, glossary: l.glossary, activity, animation: l.animation, reviewStatus: l.review_status }}
      progress={p} assets={assets} nextId={next} quizPassed={q.passed}
      sheet={s ? { sepMm: s.params.perfileria.separacionMontantesMm, boardWmm: s.params.placa.anchoMm, screwMm: s.params.fijacion.separacionTornillosCapa1Mm, verified: s.verified, name: s.name } : null} />
  );
}
