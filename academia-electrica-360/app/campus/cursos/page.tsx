import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { accessibleCourses } from "@/lib/access";
import { q } from "@/lib/db";
import { listDepartments } from "@/lib/content";
import { PageHeader, Cover, ProgressBar } from "@/components/ui";

export const metadata = { title: "Mis cursos" };

export default async function Cursos() {
  const user = await requireUser();
  const mine = await accessibleCourses(user);
  const ids = mine.map((c: any) => c.id);
  const others = await q<any>("SELECT * FROM courses WHERE published AND NOT (id = ANY($1::int[])) ORDER BY id", [ids]);
  const deps = await listDepartments();
  const checkout = process.env.HOTMART_CHECKOUT_URL;
  return (
    <div className="space-y-8">
      <PageHeader title="Mis cursos" subtitle="Tus cursos activos y el catálogo de departamentos de Academia Eléctrica 360." />
      <div className="grid gap-5 sm:grid-cols-2">
        {mine.map((c: any, i: number) => (
          <Link key={c.id} href={`/campus/cursos/${c.slug}`} className="card block transition hover:shadow-md">
            <Cover label="Curso" title={c.title} variant={i} /><h2 className="mt-3 text-lg font-bold text-navy">{c.title}</h2><p className="mt-1 text-sm text-slate">{c.summary}</p>
            <span className="chip mt-3 capitalize">{c.level}</span></Link>))}
        {others.map((c: any, i: number) => (
          <div key={c.id} className="card opacity-90"><Cover label="Curso" title={c.title} variant={i + 2} /><h2 className="mt-3 text-lg font-bold text-navy">{c.title}</h2><p className="mt-1 text-sm text-slate">{c.summary}</p>
            {checkout ? <a className="btn-gold mt-3" href={checkout}>Comprar acceso · {(c.price_cents / 100).toFixed(0)} €</a> : <p className="mt-3 text-xs text-slate">Acceso mediante compra (enlace de Hotmart pendiente de configurar).</p>}</div>))}
        {mine.length === 0 && others.length === 0 && <p className="text-slate">No hay cursos publicados.</p>}
      </div>
      <section>
        <h2 className="mb-3 text-xl font-bold text-navy">Departamentos académicos</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {deps.map((d: any) => (
            <div key={d.id} className="card"><div className="flex items-start justify-between gap-2"><h3 className="font-bold text-navy">{d.title}</h3><span className={`chip shrink-0 ${d.status === "available" ? "!bg-gold !text-navy" : ""}`}>{d.status === "available" ? "En producción" : "Pendiente de producción"}</span></div>
              <p className="mt-1 text-sm text-slate">{d.summary}</p>
              <details className="mt-2 text-sm"><summary className="cursor-pointer font-medium text-navy">Temario previsto</summary><ul className="mt-2 list-disc space-y-0.5 pl-5 text-slate">{(d.topics as string[]).map((t) => <li key={t}>{t}</li>)}</ul></details></div>))}
        </div>
        <p className="mt-3 text-xs text-slate">Los departamentos pendientes no incluyen contenido todavía: se producirán y revisarán por especialistas antes de publicarse (especialmente alta tensión y actividades de riesgo).</p>
      </section>
    </div>
  );
}
