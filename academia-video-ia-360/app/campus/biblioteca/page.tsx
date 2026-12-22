import fs from "node:fs";
import path from "node:path";
import { q } from "@/lib/db";
import { getUser } from "@/lib/session";
import { PageHead } from "@/components/PageHead";
import { CopyButton } from "@/components/CopyButton";

export const metadata = { title: "Biblioteca" };
export const dynamic = "force-dynamic";
const J = (f: string) => JSON.parse(fs.readFileSync(path.join(process.cwd(), "content/leccion-1", f), "utf8"));

export default async function Page() {
  const u = (await getUser())!;
  const tools = await q("SELECT * FROM tools ORDER BY name");
  const glos: { term: string; def: string }[] = J("glosario.json");
  const prompts: { title: string; category: string; prompt: string; note: string }[] = J("prompts.json");
  const teacher = u.role !== "student";
  return (
    <>
      <PageHead kicker="Biblioteca" title="Biblioteca">Herramientas con fuente y fecha, glosario, prompts para copiar y descargas.</PageHead>

      <section className="mb-10" aria-labelledby="herr"><h2 id="herr" className="mb-2 text-2xl font-semibold text-cyan">Herramientas</h2>
        <p className="mb-3 text-sm text-ink2">Los datos que cambian (modelo, duración de clip, créditos) viven aquí, con su fuente y su fecha de revisión, y se actualizan desde administración sin tocar las lecciones. Si un dato aparece vacío, es que aún no se ha verificado: no se escriben cifras de memoria.</p>
        <div className="overflow-x-auto"><table className="w-full min-w-[40rem] border-collapse text-sm"><thead><tr className="bg-panel2 text-left font-display text-cyan">{["Herramienta", "Modelo", "Duración de clip", "Créditos", "Fuente", "Revisado"].map((h) => <th key={h} className="border border-line p-2">{h}</th>)}</tr></thead>
          <tbody>{tools.map((t) => (<tr key={t.id} className="align-top"><td className="border border-line p-2 font-semibold">{t.name}{t.notes && <p className="mt-1 text-xs font-normal text-ink2">{t.notes}</p>}</td>
            <td className="border border-line p-2">{t.model || <em className="text-ink2">sin verificar</em>}</td><td className="border border-line p-2">{t.clip_seconds || <em className="text-ink2">sin verificar</em>}</td><td className="border border-line p-2">{t.credits || <em className="text-ink2">sin verificar</em>}</td>
            <td className="border border-line p-2">{t.source_url ? <a className="break-all text-cyan underline" href={t.source_url} rel="noopener noreferrer" target="_blank">{t.source_url}</a> : "—"}</td>
            <td className="border border-line p-2">{t.reviewed_on ? new Date(t.reviewed_on).toLocaleDateString("es-ES") : "—"}</td></tr>))}</tbody></table></div></section>

      <section className="mb-10" aria-labelledby="glo"><h2 id="glo" className="mb-3 text-2xl font-semibold text-cyan">Glosario</h2>
        <dl className="grid gap-2 sm:grid-cols-2">{glos.map((g) => <div key={g.term} className="panel p-3"><dt className="font-display font-semibold">{g.term}</dt><dd className="text-sm text-ink2">{g.def}</dd></div>)}</dl></section>

      <section className="mb-10" aria-labelledby="pro"><h2 id="pro" className="mb-3 text-2xl font-semibold text-cyan">Biblioteca de prompts</h2>
        <p className="mb-3 text-sm text-ink2">Personajes inventados. Copia uno y cambia un elemento cada vez para ver qué cambia.</p>
        <ul className="grid gap-3">{prompts.map((p) => <li key={p.title} className="panel p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">{p.title} <span className="chip ml-1">{p.category}</span></h3><CopyButton text={p.prompt} /></div><p className="mt-2 border border-line bg-[#08111e] p-3 text-sm">{p.prompt}</p><p className="mt-1 text-xs text-ink2">{p.note}</p></li>)}</ul></section>

      <section aria-labelledby="des"><h2 id="des" className="mb-3 text-2xl font-semibold text-cyan">Descargas · Lección 1</h2>
        <ul className="grid gap-2 sm:grid-cols-2">{[["manual-leccion-1.pdf", "Manual (PDF)"], ["presentacion-leccion-1.pptx", "Presentación (PowerPoint)"], ["biblioteca-prompts-leccion-1.md", "Biblioteca de prompts (texto)"], ...(teacher ? [["guion-profesor-leccion-1.pdf", "Guion del profesor"], ["narracion-leccion-1.md", "Narración"], ["solucionario-profesor-leccion-1.pdf", "Solucionario"]] : [])].map(([f, n]) => <li key={f}><a className="panel flex justify-between p-3 hover:border-cyan" href={`/api/descargas/${f}`} download>{n}<span className="text-cyan">⬇</span></a></li>)}</ul></section>
    </>
  );
}
