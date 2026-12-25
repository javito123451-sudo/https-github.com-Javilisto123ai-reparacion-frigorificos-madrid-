import { notFound } from "next/navigation";
import { q1 } from "@/lib/db";
import { PageHead } from "@/components/PageHead";
import { LessonEditor } from "@/components/admin/LessonEditor";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const l = Number.isInteger(Number(id)) ? await q1("SELECT * FROM lessons WHERE id=$1", [Number(id)]) : null;
  if (!l) notFound();
  return (<><PageHead kicker="Administración" title={`Editar: ${l.title}`} /><LessonEditor lesson={{ id: l.id, slug: l.slug, title: l.title, status: l.status, duration_min: l.duration_min, objectives: l.objectives, video_url: l.video_url, body_md: l.body_md }} /></>);
}
