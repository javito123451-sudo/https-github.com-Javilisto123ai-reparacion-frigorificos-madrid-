import { notFound } from "next/navigation";
import QuizRunner from "@/components/quiz/QuizRunner";
import { hasCourseAccess, requirePageUser } from "@/lib/auth";
import { one } from "@/lib/db";
export const dynamic = "force-dynamic";
export default async function ExamenPage({ params }: { params: Promise<{ scope: string; id: string }> }) {
  const user = await requirePageUser();
  const { scope, id } = await params;
  if (scope !== "module_final") notFound();
  const m = await one<{ id: number; title: string; position: number; course_id: number; status: string }>("SELECT id,title,position,course_id,status FROM modules WHERE id=$1", [Number(id)]);
  if (!m || m.status !== "disponible") notFound();
  if (!(await hasCourseAccess(user, m.course_id))) return <p className="card">No tienes acceso.</p>;
  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <h1 className="text-3xl font-extrabold">Examen final · Módulo {m.position}: {m.title}</h1>
      <p className="text-slate-600">Mínimo 70 % para aprobar. Con el examen aprobado y todas las lecciones completadas podrás emitir tu certificado privado de finalización.</p>
      <QuizRunner scope="module_final" id={m.id} />
    </div>
  );
}
