import Link from "next/link";
import { getUser } from "@/lib/session";
import { coursesWithProgress } from "@/lib/data";
import { PageHead } from "@/components/PageHead";

export const metadata = { title: "Mis lecciones" };
export default async function Page() {
  const u = (await getUser())!;
  const cs = await coursesWithProgress(u.id);
  return (
    <>
      <PageHead kicker="Mis lecciones" title="Todas las lecciones">Abrir una lección no cuenta como completarla: se completa al superar la actividad y marcarla.</PageHead>
      {cs.map((c) => (
        <section key={c.id} className="mb-6"><h2 className="mb-2 text-lg font-semibold text-cyan">{c.level_label} · {c.title}</h2>
          <ul className="divide-y divide-line border border-line bg-panel">
            {c.lessons.map((l: any) => (
              <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
                <span>{l.title}</span>
                {l.status === "developed" ? <span className="flex items-center gap-3"><span className="chip">{l.completed_at ? "Completada" : l.opened_at ? "En curso" : "Nueva"}</span><Link className="btn btn-sm" href={`/campus/leccion/${l.slug}`}>Abrir</Link></span> : <span className="chip">Pendiente de producción</span>}
              </li>
            ))}
          </ul></section>
      ))}
    </>
  );
}
