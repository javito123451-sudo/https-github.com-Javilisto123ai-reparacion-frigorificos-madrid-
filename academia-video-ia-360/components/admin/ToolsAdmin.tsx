"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { call } from "@/lib/client";
type T = { id?: number; name: string; model: string; clip_seconds: string; credits: string; source_url: string; reviewed_on: string | null; notes: string };
const blank: T = { name: "", model: "", clip_seconds: "", credits: "", source_url: "", reviewed_on: null, notes: "" };
export function ToolsAdmin({ rows }: { rows: T[] }) {
  const r = useRouter(); const [e, setE] = useState<T | null>(null); const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  async function save() { const x = e!; const res = await call(x.id ? `/api/admin/tools/${x.id}` : "/api/admin/tools", x.id ? "PUT" : "POST", { ...x, reviewed_on: x.reviewed_on || null }); setMsg({ ok: res.ok, t: res.ok ? "Guardado" : res.data.error ?? "Error" }); if (res.ok) { setE(null); r.refresh(); } }
  const F = ([["name", "Nombre"], ["model", "Modelo"], ["clip_seconds", "Duración de clip"], ["credits", "Créditos"], ["source_url", "Fuente (URL oficial https://)"]] as const);
  return (
    <div>
      <button className="btn btn-primary mb-4" onClick={() => setE({ ...blank })} data-testid="new-tool">+ Nueva herramienta</button>
      {msg && <p role="status" className={`mb-3 ${msg.ok ? "text-ok" : "text-coral"}`}>{msg.t}</p>}
      {e && <div className="panel vf mb-6 space-y-3 p-4"><div className="grid gap-3 sm:grid-cols-2">{F.map(([k, l]) => <div key={k}><label className="lbl" htmlFor={`t-${k}`}>{l}</label><input id={`t-${k}`} className="field" value={e[k]} onChange={(ev) => setE({ ...e, [k]: ev.target.value })} /></div>)}
        <div><label className="lbl" htmlFor="t-rev">Fecha de revisión</label><input id="t-rev" type="date" className="field" value={e.reviewed_on ?? ""} onChange={(ev) => setE({ ...e, reviewed_on: ev.target.value })} /></div></div>
        <div><label className="lbl" htmlFor="t-notes">Notas</label><textarea id="t-notes" className="field" rows={3} value={e.notes} onChange={(ev) => setE({ ...e, notes: ev.target.value })} /></div>
        <div className="flex gap-2"><button className="btn btn-primary" onClick={save} data-testid="save-tool">Guardar</button><button className="btn" onClick={() => setE(null)}>Cancelar</button></div></div>}
      <ul className="divide-y divide-line border border-line bg-panel">{rows.map((t) => <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 p-3"><span><b>{t.name}</b> <span className="text-sm text-ink2">· {t.model || "modelo sin verificar"} · revisado: {t.reviewed_on ?? "—"}</span></span>
        <span className="flex gap-2"><button className="btn btn-sm" onClick={() => setE(t)}>Editar</button><button className="btn btn-sm" onClick={async () => { if (confirm("¿Eliminar esta ficha?")) { await call(`/api/admin/tools/${t.id}`, "DELETE"); r.refresh(); } }}>Borrar</button></span></li>)}</ul>
    </div>
  );
}
