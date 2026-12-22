"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { call } from "./api";

export default function ModuleControls({ module, course }: { module?: any; course?: any }) {
  const r = useRouter(); const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget).entries()) as any;
    const res = module ? await call("PATCH", `/api/admin/modules/${module.id}`, { title: f.title, summary: f.summary, status: f.status })
      : await call("PATCH", `/api/admin/courses/${course.id}`, { title: f.title, subtitle: f.subtitle, description: f.description, price_eur: f.price === "" ? null : Number(f.price), published: f.published === "on" });
    setMsg({ ok: res.ok, t: res.ok ? "Guardado." : res.data.error }); if (res.ok) r.refresh();
  }
  if (module) return (
    <form onSubmit={submit} className="grid gap-2 md:grid-cols-[1fr_180px_auto]" aria-label={`Módulo ${module.position}`}>
      <input name="title" defaultValue={module.title} className="input font-bold" aria-label="Título del módulo" />
      <select name="status" defaultValue={module.status} className="input" aria-label="Estado del módulo"><option value="disponible">disponible</option><option value="borrador">borrador</option><option value="proximamente">próximamente</option></select>
      <button className="btn btn-dark">Guardar</button><textarea name="summary" defaultValue={module.summary} className="input md:col-span-3" rows={2} aria-label="Resumen" />
      {msg && <p role="status" className={`md:col-span-3 text-sm ${msg.ok ? "text-emerald-700" : "text-red-700"}`}>{msg.t}</p>}
    </form>);
  return (
    <form onSubmit={submit} className="card grid gap-2 md:grid-cols-2" aria-label="Curso">
      <div><label className="label">Título del curso</label><input name="title" defaultValue={course.title} className="input" /></div>
      <div><label className="label">Precio de referencia (€)</label><input name="price" defaultValue={course.price_eur ?? ""} className="input" inputMode="decimal" /></div>
      <div className="md:col-span-2"><label className="label">Subtítulo</label><input name="subtitle" defaultValue={course.subtitle} className="input" /></div>
      <div className="md:col-span-2"><label className="label">Descripción</label><textarea name="description" defaultValue={course.description} className="input" rows={2} /></div>
      <label className="text-sm font-semibold"><input type="checkbox" name="published" defaultChecked={course.published} /> Curso visible en el campus</label>
      <div className="text-right"><button className="btn btn-dark">Guardar curso</button></div>
      {msg && <p role="status" className={`md:col-span-2 text-sm ${msg.ok ? "text-emerald-700" : "text-red-700"}`}>{msg.t}</p>}
    </form>);
}
