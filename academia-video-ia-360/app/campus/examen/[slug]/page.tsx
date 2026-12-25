import Link from "next/link";
import { notFound } from "next/navigation";
import { getUser } from "@/lib/session";
import { q1 } from "@/lib/db";
import { getLesson, hasAccess } from "@/lib/progress";
import { ExamRunner } from "@/components/ExamRunner";
import { PageHead } from "@/components/PageHead";

export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const u = (await getUser())!;
  const l = await getLesson(slug);
  if (!l || l.status !== "developed") notFound();
  if (!(await hasAccess(u.id, u.role, l.cid))) return <p className="panel p-6">No tienes acceso a este curso.</p>;
  const b = await q1("SELECT max(score)::float AS b FROM exam_attempts WHERE user_id=$1 AND lesson_id=$2", [u.id, l.id]);
  return (<><PageHead kicker="Examen" title={l.title}>Diez preguntas de distintos tipos. Al entregar verás tu nota y la explicación de cada respuesta. Se aprueba con 7 o más y puedes repetirlo.</PageHead>
    <ExamRunner lessonId={l.id} best={b?.b ?? null} /><p className="mt-8"><Link className="text-cyan underline" href={`/campus/leccion/${l.slug}`}>← Volver a la lección</Link></p></>);
}
