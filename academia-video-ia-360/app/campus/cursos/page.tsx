import Link from "next/link";
import { getUser } from "@/lib/session";
import { coursesWithProgress } from "@/lib/data";
import { PageHead } from "@/components/PageHead";
import { Cover } from "@/components/Cover";
import { hotmartConfig, isTestMode } from "@/lib/hotmart";

export const metadata = { title: "Mis cursos" };
export default async function Page() {
  const u = (await getUser())!;
  const cs = await coursesWithProgress(u.id);
  const cfg = hotmartConfig();
  return (
    <>
      <PageHead kicker="Mis cursos" title="Cursos">Cinco niveles y un máster. Solo la lección 1 del nivel 1 está producida; el resto aparece como «Pendiente de producción».</PageHead>
      <ul className="grid gap-4 sm:grid-cols-2">
        {cs.map((c) => {
          const active = c.status === "active";
          const access = u.role !== "student" || c.enrolled;
          return (
            <li key={c.id} className="panel overflow-hidden">
              <Cover seed={c.slug} label={c.level_label} pending={!active} className="aspect-video w-full" />
              <div className="p-4">
                <div className="mb-2 flex flex-wrap gap-2"><span className={`chip ${active ? "chip-ok" : ""}`}>{active ? "Disponible" : "Pendiente de producción"}</span>{active && access && <span className="chip chip-cyan">Con acceso</span>}</div>
                <h2 className="text-xl font-semibold">{c.title}</h2><p className="mt-1 text-sm text-ink2">{c.summary}</p>
                {active && c.price_eur !== null && <p className="mt-2 text-sm">Precio: <b>{Number(c.price_eur).toLocaleString("es-ES")} €</b> <span className="text-ink2">· {c.price_note}</span></p>}
                <div className="mt-3">{active ? (access ? <Link className="btn btn-primary btn-sm" href={`/campus/cursos/${c.slug}`}>Abrir curso</Link> : !isTestMode() && cfg.checkoutUrl ? <a className="btn btn-primary btn-sm" href={cfg.checkoutUrl}>Comprar en Hotmart</a> : <span className="text-sm text-ink2">Sin acceso todavía.</span>) : <Link className="btn btn-sm" href={`/campus/cursos/${c.slug}`}>Ver estructura</Link>}</div>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
