import Link from "next/link";
import { getCourse, courseProgress } from "@/lib/data";
import { hasCourseAccess, requirePageUser } from "@/lib/auth";
export const metadata = { title: "Mis cursos" };
export default async function Cursos() {
  const user = await requirePageUser();
  const c = await getCourse();
  const access = c ? await hasCourseAccess(user, c.id) : false;
  const prog = c && access ? await courseProgress(c.id, user.id) : null;
  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <h1 className="text-3xl font-extrabold">Mis cursos</h1>
      {c && access ? (
        <Link href={`/campus/curso/${c.slug}`} className="card block hover:border-[#F29B38]">
          <h2 className="text-xl font-extrabold">{c.title}</h2><p className="text-sm text-slate-600">{c.description}</p>
          <div className="mt-3 h-2.5 rounded-full bg-slate-200"><div className="h-2.5 rounded-full bg-[#F29B38]" style={{ width: `${prog?.pct ?? 0}%` }} /></div>
          <p className="mt-1 text-xs text-slate-500">{prog?.done}/{prog?.total} lecciones disponibles completadas</p>
        </Link>
      ) : <p className="card">No tienes cursos activos.</p>}
    </div>
  );
}
