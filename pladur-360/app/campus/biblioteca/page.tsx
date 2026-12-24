import { Download } from "lucide-react";
import { hasCourseAccess, requirePageUser } from "@/lib/auth";
import { getCourse } from "@/lib/data";
import { query } from "@/lib/db";
export const metadata = { title: "Biblioteca" };
export const dynamic = "force-dynamic";
const REFS = [
  ["UNE-EN 520", "Placas de yeso laminado: definiciones, requisitos y métodos de ensayo."],
  ["UNE-EN 14195", "Componentes de perfilería metálica para sistemas de placa de yeso laminado."],
  ["UNE-EN 13963", "Materiales para el tratamiento de juntas de placas de yeso laminado."],
  ["UNE 102043", "Montaje de los sistemas constructivos con placas de yeso laminado."],
  ["CTE (DB-SI, DB-HR, DB-HE…)", "Código Técnico de la Edificación: seguridad en caso de incendio, protección frente al ruido, ahorro de energía."],
  ["Ley 31/1995 · RD 1627/1997", "Prevención de riesgos laborales y seguridad y salud en obras de construcción."],
];
export default async function Biblioteca() {
  const user = await requirePageUser();
  const c = await getCourse();
  const ok = c ? await hasCourseAccess(user, c.id) : false;
  const assets = ok ? await query<any>("SELECT a.id,a.title,a.kind,a.size_bytes,l.title lesson FROM lesson_assets a JOIN lessons l ON l.id=a.lesson_id WHERE l.published ORDER BY a.id") : [];
  const lessons = ok ? await query<any>("SELECT title,glossary FROM lessons WHERE published ORDER BY module_id,position") : [];
  const sheets = await query<any>("SELECT name,verified,source_doc,params FROM system_sheets ORDER BY id");
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <h1 className="text-3xl font-extrabold">Biblioteca</h1>
      <section className="card"><h2 className="text-xl font-extrabold">Materiales descargables</h2>
        {assets.length ? <ul className="mt-2 divide-y">{assets.map((a: any) => (<li key={a.id} className="flex items-center justify-between gap-2 py-2"><span><b className="uppercase text-xs mr-2 text-[#d9811c]">{a.kind}</b>{a.title}<span className="block text-xs text-slate-500">{a.lesson}</span></span><a className="btn btn-ghost py-1" href={`/api/assets/${a.id}`}><Download size={16} />Descargar</a></li>))}</ul> : <p className="text-sm text-slate-500">Sin materiales.</p>}</section>
      <section className="card"><h2 className="text-xl font-extrabold">Glosario</h2>
        {lessons.map((l: any) => (<details key={l.title} className="mt-2"><summary className="cursor-pointer font-bold">{l.title} ({l.glossary.length} términos)</summary><dl className="mt-2 grid gap-2 md:grid-cols-2">{l.glossary.map((g: any) => (<div key={g.term} className="rounded bg-slate-50 p-2"><dt className="font-bold">{g.term}</dt><dd className="text-sm">{g.def}</dd></div>))}</dl></details>))}</section>
      <section className="card"><h2 className="text-xl font-extrabold">Fichas de sistema</h2>
        <ul className="mt-2 space-y-2">{sheets.map((s: any) => (<li key={s.name} className="rounded-lg border border-slate-200 p-3"><p className="font-bold">{s.name} <span className={`badge ml-1 ${s.verified ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}`}>{s.verified ? "verificada" : "demostración, sin verificar"}</span></p><p className="text-sm text-slate-600">{s.params.descripcion}</p><p className="text-xs text-slate-500">Fuente: {s.source_doc ?? "sin documentación asociada"}</p></li>))}</ul></section>
      <section className="card"><h2 className="text-xl font-extrabold">Referencias normativas</h2><p className="text-xs text-slate-500">Listado orientativo a verificar (versiones vigentes) por el revisor técnico.</p>
        <ul className="mt-2 space-y-1">{REFS.map(([a, b]) => (<li key={a} className="text-sm"><b>{a}</b> — {b}</li>))}</ul></section>
    </div>
  );
}
