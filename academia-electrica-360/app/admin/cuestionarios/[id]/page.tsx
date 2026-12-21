import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth";
import { q, one } from "@/lib/db";
import { PageHeader } from "@/components/ui";
import { QuizForm, QuestionForm } from "@/components/admin/Forms";
import { deleteQuestionAction } from "@/app/actions/admin";
import { TYPE_LABEL } from "@/evaluaciones/schemas";

export default async function AdminQuiz({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("content.manage");
  const { id } = await params;
  const z = await one<any>("SELECT * FROM quizzes WHERE id=$1", [Number(id) || 0]);
  if (!z) notFound();
  const qs = await q<any>("SELECT * FROM questions WHERE quiz_id=$1 ORDER BY position,id", [z.id]);
  return (
    <div className="space-y-6">
      <PageHeader title={z.title} subtitle={`${z.kind === "exam" ? "Examen" : z.kind === "final" ? "Examen final" : "Actividad"} · ${qs.length} preguntas`} />
      {z.lesson_id && <p><Link className="text-sm text-navy underline" href={`/admin/lecciones/${z.lesson_id}`}>← Volver a la lección</Link></p>}
      <QuizForm z={z} />
      <section className="space-y-3"><h2 className="text-xl font-bold text-navy">Preguntas</h2>
        {qs.map((x: any, n: number) => (
          <details key={x.id} className="card"><summary className="cursor-pointer"><span className="chip mr-2">{TYPE_LABEL[x.type as keyof typeof TYPE_LABEL]}</span><span className="font-semibold text-navy">{n + 1}. {x.prompt}</span></summary>
            <div className="mt-3 space-y-3"><QuestionForm quizId={z.id} q={x} />
              <form action={deleteQuestionAction}><input type="hidden" name="id" value={x.id} /><input type="hidden" name="quiz_id" value={z.id} /><button className="btn-danger">Eliminar pregunta</button></form></div></details>))}
        <h3 className="pt-2 text-lg font-bold text-navy">Añadir pregunta</h3><QuestionForm quizId={z.id} /></section>
    </div>
  );
}
