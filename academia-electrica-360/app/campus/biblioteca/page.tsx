import { requireUser } from "@/lib/auth";
import { isStaff } from "@/lib/permissions";
import { accessibleCourses } from "@/lib/access";
import { q } from "@/lib/db";
import { PageHeader, EmptyState } from "@/components/ui";
import { Icon } from "@/components/Icon";

export const metadata = { title: "Biblioteca" };

export default async function Biblioteca() {
  const user = await requireUser();
  const staff = isStaff(user.role);
  const ids = (await accessibleCourses(user)).map((c: any) => c.id);
  const rows = await q<any>(
    `SELECT r.id,r.title,r.kind,r.staff_only,c.title AS course FROM resources r
     JOIN courses c ON c.id = COALESCE(r.course_id,(SELECT m.course_id FROM lessons l JOIN modules m ON m.id=l.module_id WHERE l.id=r.lesson_id))
     WHERE c.id = ANY($1::int[]) AND (r.library OR $2) AND ($2 OR NOT r.staff_only) ORDER BY c.id, r.id`, [ids, staff]);
  return (
    <div>
      <PageHeader title="Biblioteca" subtitle="Manuales en PDF, presentaciones y material de apoyo de tus cursos." />
      {rows.length === 0 ? <EmptyState title="Biblioteca vacía">Los materiales aparecerán cuando tengas un curso activo.</EmptyState> :
        <ul className="grid gap-3 sm:grid-cols-2">{rows.map((r: any) => (
          <li key={r.id}><a href={`/api/resources/${r.id}`} className="card flex items-center gap-3 !p-4 hover:shadow-md"><span className="rounded-xl bg-navy p-2.5 text-gold"><Icon name="download" /></span>
            <span className="min-w-0"><span className="block font-medium text-navy">{r.title}</span><span className="text-xs text-slate">{r.course} · {String(r.kind).toUpperCase()}{r.staff_only && " · solo docentes"}</span></span></a></li>))}</ul>}
    </div>
  );
}
