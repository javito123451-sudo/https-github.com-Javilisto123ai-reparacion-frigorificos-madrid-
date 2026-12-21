import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { q } from "@/lib/db";
import { PageHeader } from "@/components/ui";
import { CourseForm } from "@/components/admin/Forms";

export const metadata = { title: "Cursos y contenidos" };
export default async function AdminCursos() {
  await requirePermission("content.manage");
  const courses = await q<any>(`SELECT c.*, (SELECT count(*)::int FROM lessons l JOIN modules m ON m.id=l.module_id WHERE m.course_id=c.id AND l.status='published') AS pub, (SELECT count(*)::int FROM lessons l JOIN modules m ON m.id=l.module_id WHERE m.course_id=c.id) AS total FROM courses c ORDER BY c.id`);
  return (
    <div className="space-y-6">
      <PageHeader title="Cursos y contenidos" subtitle="Crea cursos, módulos y lecciones; sube vídeos y PDF; configura preguntas y exámenes; publica o despublica." />
      <ul className="space-y-3">{courses.map((c: any) => <li key={c.id} className="card flex flex-wrap items-center justify-between gap-3"><div><div className="font-bold text-navy">{c.title}</div><div className="text-sm text-slate">{c.pub}/{c.total} lecciones publicadas · {(c.price_cents / 100).toFixed(0)} € · <span className={c.published ? "font-semibold text-ok" : "font-semibold text-gold-700"}>{c.published ? "Publicado" : "Sin publicar"}</span></div></div><Link className="btn-primary" href={`/admin/cursos/${c.id}`}>Editar</Link></li>)}</ul>
      <section><h2 className="mb-3 text-xl font-bold text-navy">Nuevo curso</h2><CourseForm /></section>
    </div>
  );
}
