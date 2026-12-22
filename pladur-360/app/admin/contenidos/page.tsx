import Link from "next/link";
import { query } from "@/lib/db";
import ModuleControls from "@/components/admin/ModuleControls";
export const metadata = { title: "Contenidos" };
export default async function Contenidos() {
  const mods = await query<any>("SELECT id,position,title,summary,status FROM modules ORDER BY position");
  const lessons = await query<any>("SELECT id,module_id,position,title,published,review_status,jsonb_array_length(content) blocks FROM lessons ORDER BY module_id,position");
  const course = (await query<any>("SELECT id,title,subtitle,description,price_eur,published FROM courses LIMIT 1"))[0];
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <h1 className="text-3xl font-extrabold">Cursos, módulos y lecciones</h1>
      <ModuleControls course={course} />
      {mods.map((m: any) => (<section key={m.id} className="card"><ModuleControls module={m} />
        <ul className="mt-3 divide-y divide-slate-100">{lessons.filter((l: any) => l.module_id === m.id).map((l: any) => (<li key={l.id} className="flex flex-wrap items-center gap-2 py-2"><span className="w-6 text-slate-400">{l.position}</span><Link className="flex-1 font-semibold underline" href={`/admin/lecciones/${l.id}`}>{l.title}</Link>
          <span className={`badge ${l.published ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}`}>{l.published ? "publicada" : "sin publicar"}</span><span className="badge bg-slate-100">{l.blocks} bloques</span>
          <span className={`badge ${l.review_status === "revisada" ? "bg-sky-100 text-sky-800" : "bg-amber-100 text-amber-900"}`}>{l.review_status === "revisada" ? "revisada" : "pendiente de revisión"}</span></li>))}</ul></section>))}
    </div>
  );
}
