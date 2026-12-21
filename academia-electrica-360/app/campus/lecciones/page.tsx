import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { accessibleCourses } from "@/lib/access";
import { q } from "@/lib/db";
import { PageHeader, EmptyState } from "@/components/ui";
import { lessonState } from "@/lib/progress";

export const metadata = { title: "Mis lecciones" };

export default async function Lecciones() {
  const user = await requireUser();
  const courses = await accessibleCourses(user);
  const rows = await q<any>(
    `SELECT l.id,l.slug,l.title,l.status,l.duration_min,m.position AS mp,l.position AS lp,m.title AS module,c.slug AS course_slug,c.title AS course
     FROM lessons l JOIN modules m ON m.id=l.module_id JOIN courses c ON c.id=m.course_id WHERE c.id = ANY($1::int[]) AND l.status='published' ORDER BY c.id,m.position,l.position`, [courses.map((c: any) => c.id)]);
  const items = await Promise.all(rows.map(async (r: any) => ({ ...r, st: await lessonState(user.id, r.id) })));
  return (
    <div>
      <PageHeader title="Mis lecciones" subtitle="Lecciones publicadas de tus cursos y los requisitos para completarlas." />
      {items.length === 0 ? <EmptyState title="Aún no hay lecciones disponibles">Cuando tengas un curso activo, sus lecciones publicadas aparecerán aquí.</EmptyState> :
        <div className="space-y-3">{items.map((r) => (
          <Link key={r.id} href={`/campus/lecciones/${r.course_slug}/${r.slug}`} className="card block hover:shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2"><div><div className="text-xs text-slate">{r.course} · Módulo {r.mp}</div><div className="text-lg font-bold text-navy">{r.mp}.{r.lp} {r.title}</div></div>
              <span className={`chip ${r.st.completedAt ? "!bg-green-100 !text-ok" : ""}`}>{r.st.completedAt ? "Completada" : "En curso"}</span></div>
            <ul className="mt-3 flex flex-wrap gap-2 text-xs">{[["Clase vista", r.st.classViewed], ["Actividad superada", r.st.activityPassed && r.st.hasActivity], ["Examen aprobado", r.st.examPassed]].map(([l, ok]) => <li key={String(l)} className={`chip ${ok ? "!bg-green-100 !text-ok" : "!bg-navy-50"}`}>{ok ? "✓ " : "○ "}{l as string}</li>)}</ul></Link>))}</div>}
    </div>
  );
}
