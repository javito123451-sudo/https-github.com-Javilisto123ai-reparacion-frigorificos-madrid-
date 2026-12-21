import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth";
import { q, one } from "@/lib/db";
import { courseTree } from "@/lib/content";
import { PageHeader } from "@/components/ui";
import { CourseForm } from "@/components/admin/Forms";
import { saveModuleAction, deleteModuleAction, addLessonAction } from "@/app/actions/admin";

export default async function AdminCurso({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("content.manage");
  const { id } = await params;
  const course = await one<any>("SELECT * FROM courses WHERE id=$1", [Number(id) || 0]);
  if (!course) notFound();
  const tree = (await courseTree(course.id, true))!;
  return (
    <div className="space-y-6">
      <PageHeader title={course.title} subtitle="Datos del curso, módulos y lecciones." />
      <CourseForm c={course} />
      <section><h2 className="mb-3 text-xl font-bold text-navy">Módulos y lecciones</h2>
        <div className="space-y-4">{tree.modules.map((m) => (
          <div key={m.id} className="card">
            <form action={saveModuleAction} className="grid gap-2 sm:grid-cols-[1fr_auto_auto]"><input type="hidden" name="id" value={m.id} /><input type="hidden" name="course_id" value={course.id} />
              <div className="space-y-2"><input name="title" defaultValue={m.title} className="input font-semibold" aria-label={`Título del módulo ${m.position}`} /><input name="summary" defaultValue={m.summary} className="input" aria-label="Resumen del módulo" /></div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={m.published} />Publicado</label><button className="btn-ghost">Guardar módulo</button></form>
            <ul className="mt-3 divide-y divide-navy/10">{m.lessons.map((l) => <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"><span>{m.position}.{l.position} {l.title}</span><span className="flex items-center gap-2"><span className={`chip ${l.status === "published" ? "!bg-green-100 !text-ok" : l.status === "draft" ? "!bg-gold-100 !text-gold-700" : ""}`}>{l.status === "published" ? "Publicada" : l.status === "draft" ? "Borrador" : "Pendiente"}</span><Link className="btn-ghost !py-1" href={`/admin/lecciones/${l.id}`}>Editar</Link></span></li>)}</ul>
            <form action={addLessonAction} className="mt-3 flex flex-wrap gap-2"><input type="hidden" name="module_id" value={m.id} /><input type="hidden" name="course_id" value={course.id} /><input name="title" required placeholder="Título de la nueva lección" className="input !w-72" aria-label="Título de la nueva lección" /><button className="btn-ghost">Añadir lección</button></form>
            <form action={deleteModuleAction} className="mt-2"><input type="hidden" name="id" value={m.id} /><input type="hidden" name="course_id" value={course.id} /><button className="text-xs text-bad underline">Eliminar módulo (solo si no tiene progreso)</button></form>
          </div>))}
          <form action={saveModuleAction} className="card flex flex-wrap gap-2"><input type="hidden" name="course_id" value={course.id} /><input name="title" required placeholder="Título del nuevo módulo" className="input !w-80" aria-label="Título del nuevo módulo" /><input name="summary" placeholder="Resumen" className="input !w-80" aria-label="Resumen del nuevo módulo" /><button className="btn-primary">Añadir módulo</button></form>
        </div></section>
    </div>
  );
}
