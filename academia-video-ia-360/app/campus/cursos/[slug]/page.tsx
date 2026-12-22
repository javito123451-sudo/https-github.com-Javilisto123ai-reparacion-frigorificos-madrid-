import Link from "next/link";
import { notFound } from "next/navigation";
import { getUser } from "@/lib/session";
import { coursesWithProgress } from "@/lib/data";
import { PageHead } from "@/components/PageHead";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const u = (await getUser())!;
  const c = (await coursesWithProgress(u.id)).find((x) => x.slug === slug);
  if (!c) notFound();
  return (
    <>
      <PageHead kicker={c.level_label} title={c.title}>{c.summary}</PageHead>
      {c.status !== "active" && <p className="mb-4 border border-line bg-panel p-3 text-sm text-ink2">Este nivel está <b className="text-ink">pendiente de producción</b>: la estructura está definida, pero todavía no hay contenido. {c.slug === "publicar-y-ganar-dinero" && "Además, el nivel 5 debe pasar una revisión legal antes de publicarse."}</p>}
      <ol className="space-y-3">
        {c.lessons.map((l: any, i: number) => {
          const dev = l.status === "developed";
          return (
            <li key={l.id} className="panel flex flex-wrap items-center gap-3 p-4">
              <span className="font-display text-2xl text-cyan">{String(i + 1).padStart(2, "0")}</span>
              <div className="min-w-0 flex-1"><p className="font-semibold">{l.title}</p>
                <p className="text-sm text-ink2">{dev ? (l.completed_at ? "Completada ✓" : l.opened_at ? "En curso" : "Sin empezar") : "Pendiente de producción"}{dev && l.best_exam !== null && ` · Examen: ${Number(l.best_exam).toLocaleString("es-ES", { minimumFractionDigits: 1 })}`}</p></div>
              {dev && (u.role !== "student" || c.enrolled) ? <Link className="btn btn-primary btn-sm" href={`/campus/leccion/${l.slug}`}>Abrir</Link> : <span className="chip">{dev ? "Sin acceso" : "Pendiente"}</span>}
            </li>
          );
        })}
      </ol>
    </>
  );
}
