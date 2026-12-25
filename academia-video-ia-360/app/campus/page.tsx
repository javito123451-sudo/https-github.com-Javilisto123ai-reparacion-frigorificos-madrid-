import Link from "next/link";
import { getUser } from "@/lib/session";
import { summary } from "@/lib/data";
import { PageHead } from "@/components/PageHead";
import { Cover } from "@/components/Cover";

export const metadata = { title: "Mi aprendizaje" };
export default async function Page() {
  const u = (await getUser())!;
  const s = await summary(u.id);
  const first = s.courses[0];
  const l1 = first.lessons.find((l: any) => l.status === "developed");
  const state = !l1?.opened_at ? "Empezar" : l1.completed_at ? "Repasar" : "Continuar";
  return (
    <>
      <PageHead kicker="Mi aprendizaje" title={`Hola, ${u.name.split(" ")[0]}`}>Imagina. Describe. Crea vídeo con IA. Aquí tienes tu punto de partida.</PageHead>
      {l1 && (
        <section className="panel vf mb-6 grid overflow-hidden sm:grid-cols-[minmax(0,16rem)_1fr]" aria-label="Continúa aprendiendo">
          <Cover seed={l1.slug} label="Lección 1" className="h-full min-h-40 w-full" />
          <div className="p-5"><p className="text-xs uppercase tracking-wider text-ink2">{first.title}</p><h2 className="text-2xl font-bold">{l1.title}</h2>
            <p className="mt-1 text-sm text-ink2">{l1.completed_at ? "Lección completada." : l1.activity_passed_at ? "Actividad superada: marca la lección como completada y haz el examen." : l1.opened_at ? "Retoma donde lo dejaste." : "Vídeo, presentación, apuntes, actividad y examen."}</p>
            <Link href={`/campus/leccion/${l1.slug}`} className="btn btn-primary mt-4">{state} lección</Link></div>
        </section>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="panel p-4"><p className="text-xs uppercase text-ink2">Progreso</p><p className="font-display text-4xl text-cyan">{s.pct}%</p><p className="text-sm text-ink2">{s.done} de {s.developed} lección(es) desarrolladas</p></div>
        <div className="panel p-4"><p className="text-xs uppercase text-ink2">Ruleta</p><p className="font-display text-4xl text-cyan">{s.stats.points}</p><p className="text-sm text-ink2">puntos · rango {s.rank.name}</p></div>
        <div className="panel p-4"><p className="text-xs uppercase text-ink2">Laboratorio</p><p className="font-display text-2xl">{s.lab ? "Reto conseguido ✓" : "Reto pendiente"}</p><p className="text-sm text-ink2">Constructor con los 7 elementos</p></div>
      </div>
      <h2 className="mb-3 mt-8 text-xl font-semibold">Atajos</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        {[["/campus/laboratorio", "Laboratorio virtual", "Construye, revisa y calcula."], ["/campus/ruleta", "Ruleta de retos", "Entrena jugando."], ["/campus/biblioteca", "Biblioteca", "Herramientas, glosario y prompts."]].map(([h, t, d]) => (
          <Link key={h} href={h} className="panel p-4 hover:border-cyan"><p className="font-display text-lg text-cyan">{t}</p><p className="text-sm text-ink2">{d}</p></Link>
        ))}
      </div>
    </>
  );
}
