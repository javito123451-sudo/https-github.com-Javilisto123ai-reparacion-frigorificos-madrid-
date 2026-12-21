import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { isStaff } from "@/lib/permissions";
import { quizById, canAccessQuiz, publicQuestions, attemptsUsed } from "@/lib/quiz";
import { attemptsLeft } from "@/evaluaciones/engine";
import { q, one } from "@/lib/db";
import { QuizRunner } from "@/components/quiz/QuizRunner";
import { PageHeader, Notice } from "@/components/ui";

export default async function ExamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const z = await quizById(Number(id) || 0);
  if (!z) notFound();
  if (!(await canAccessQuiz(user, z))) redirect("/campus/examenes");
  const qs = await publicQuestions(z.id);
  const used = await attemptsUsed(user.id, z.id);
  const left = attemptsLeft(z.max_attempts, used);
  const lesson = z.lesson_id ? await one<any>("SELECT l.slug, c.slug AS course_slug FROM lessons l JOIN modules m ON m.id=l.module_id JOIN courses c ON c.id=m.course_id WHERE l.id=$1", [z.lesson_id]) : null;
  const lessonHref = lesson ? `/campus/lecciones/${lesson.course_slug}/${lesson.slug}` : undefined;
  return (
    <div className="space-y-5">
      <PageHeader title={z.title} subtitle={z.intro} />
      <div className="flex flex-wrap gap-2 text-sm"><span className="chip">{qs.length} preguntas</span><span className="chip">Aprobado: {z.pass_percent} %</span><span className="chip">{z.max_attempts ? `Intentos: ${used}/${z.max_attempts}` : "Intentos ilimitados"}</span></div>
      {qs.length === 0 ? <Notice tone="warn">Este cuestionario todavía no tiene preguntas.</Notice> :
        <QuizRunner quizId={z.id} kind={z.kind} passPercent={z.pass_percent} questions={qs as any} attemptsLeft={left} maxAttempts={z.max_attempts} lessonHref={lessonHref} preview={isStaff(user.role)} />}
    </div>
  );
}
