import { notFound } from "next/navigation";
import Link from "next/link";
import { one, query } from "@/lib/db";
import { requirePageUser } from "@/lib/auth";
import LessonEditor from "@/components/admin/LessonEditor";
export const dynamic = "force-dynamic";
export default async function EditLesson({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePageUser(["administrador", "profesor"]);
  const id = Number((await params).id);
  const l = await one<any>("SELECT l.*,m.title module_title FROM lessons l JOIN modules m ON m.id=l.module_id WHERE l.id=$1", [id]);
  if (!l) notFound();
  const assets = await query<any>("SELECT id,kind,title,filename,size_bytes FROM lesson_assets WHERE lesson_id=$1 ORDER BY id", [id]);
  const lessonQs = await query<any>("SELECT * FROM questions WHERE lesson_id=$1 AND scope='lesson' ORDER BY position", [id]);
  const finalQs = await query<any>("SELECT * FROM questions WHERE module_id=$1 AND scope='module_final' ORDER BY position", [l.module_id]);
  return (<div className="mx-auto max-w-5xl space-y-4"><Link href="/admin/contenidos" className="text-sm underline">← Contenidos</Link>
    <h1 className="text-3xl font-extrabold">Editar lección</h1><p className="text-slate-600">{l.module_title}</p>
    <LessonEditor lesson={l} assets={assets} lessonQuestions={lessonQs} finalQuestions={finalQs} isAdmin={user.role === "administrador"} /></div>);
}
