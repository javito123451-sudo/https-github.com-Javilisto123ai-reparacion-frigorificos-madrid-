"use client";
import Link from "next/link";
import { useState } from "react";
import { call } from "@/lib/client";

export function LessonEditor({ lesson }: { lesson: { id: number; slug: string; title: string; status: string; duration_min: string; objectives: string[]; video_url: string; body_md: string } }) {
  const [f, setF] = useState({ ...lesson, objectives: lesson.objectives.join("\n") });
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  async function save(e: React.FormEvent) {
    e.preventDefault(); setMsg(null);
    const r = await call(`/api/admin/lessons/${lesson.id}`, "PUT", { ...f, objectives: f.objectives.split("\n").map((s) => s.trim()).filter(Boolean) });
    setMsg({ ok: r.ok, t: r.ok ? "Guardado. Ya se ve en el campus del alumno." : r.data.error ?? "Error" });
  }
  return (
    <form onSubmit={save} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2"><label className="lbl" htmlFor="t">Título</label><input id="t" className="field" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
        <div><label className="lbl" htmlFor="s">Estado</label><select id="s" className="field" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}><option value="developed">Producida</option><option value="pending">Pendiente de producción</option></select></div>
        <div><label className="lbl" htmlFor="d">Duración</label><input id="d" className="field" value={f.duration_min} onChange={(e) => setF({ ...f, duration_min: e.target.value })} /></div>
        <div className="sm:col-span-2"><label className="lbl" htmlFor="v">URL del vídeo (https://, opcional)</label><input id="v" className="field" value={f.video_url} onChange={(e) => setF({ ...f, video_url: e.target.value })} placeholder="https://…" /></div>
      </div>
      <div><label className="lbl" htmlFor="o">Objetivos (uno por línea)</label><textarea id="o" className="field" rows={5} value={f.objectives} onChange={(e) => setF({ ...f, objectives: e.target.value })} /></div>
      <div><label className="lbl" htmlFor="b">Texto de la lección (Markdown sencillo: ## títulos, listas, **negrita**, tablas)</label><textarea id="b" className="field font-mono text-sm" rows={22} value={f.body_md} onChange={(e) => setF({ ...f, body_md: e.target.value })} /></div>
      <div className="flex flex-wrap items-center gap-3"><button className="btn btn-primary" data-testid="save-lesson">Guardar cambios</button><Link className="btn" href={`/campus/leccion/${lesson.slug}`} target="_blank">Ver como alumno ↗</Link>{msg && <span role="status" className={msg.ok ? "text-ok" : "text-coral"}>{msg.t}</span>}</div>
    </form>
  );
}
