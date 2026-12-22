"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { call } from "@/lib/client";

type Row = { id?: number; type: string; prompt: string; data: any; explanation: string; active: boolean };
const TYPES: [string, string, string][] = [
  ["quick", "Pregunta rápida", '{"options":["A","B","C","D"],"answer":1}'],
  ["truefalse", "Verdad o mentira", '{"answer":true}'],
  ["gap", "Caza el fallo", '{"options":["Sonido","Luz","Cámara","Sujeto"],"answer":0}'],
  ["shot", "Adivina la toma", '{"scene":{"subject":"gato","escenario":"playa","luz":"atardecer","plano":"medio"},"options":["Plano general","Plano medio","Primer plano"],"answer":1}'],
  ["credits", "Cuentas claras", '{"answer":5,"unit":"vídeos"}'],
  ["complete", "Completa el prompt", '{"options":["A","B","C"],"answer":0}'],
  ["order", "Pon en orden", '{"items":["Primero","Segundo","Tercero"]}'],
];
const label = (t: string) => TYPES.find((x) => x[0] === t)?.[1] ?? t;

export function ChallengeAdmin({ rows }: { rows: Row[] }) {
  const r = useRouter();
  const blank = (): Row => ({ type: "quick", prompt: "", data: JSON.parse(TYPES[0][2]), explanation: "", active: true });
  const [edit, setEdit] = useState<(Row & { json: string }) | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const open = (row: Row) => setEdit({ ...row, json: JSON.stringify(row.data, null, 2) });
  async function save() {
    if (!edit) return;
    const res = await call(edit.id ? `/api/admin/challenges/${edit.id}` : "/api/admin/challenges", edit.id ? "PUT" : "POST", { type: edit.type, prompt: edit.prompt, explanation: edit.explanation, active: edit.active, data: edit.json });
    setMsg({ ok: res.ok, t: res.ok ? "Guardado" : res.data.error ?? "Error" });
    if (res.ok) { setEdit(null); r.refresh(); }
  }
  async function del(id: number) { if (!confirm("¿Eliminar este reto?")) return; await call(`/api/admin/challenges/${id}`, "DELETE"); r.refresh(); }
  return (
    <div>
      <button className="btn btn-primary mb-4" onClick={() => open(blank())} data-testid="new-challenge">+ Nuevo reto</button>
      {msg && <p role="status" className={`mb-3 ${msg.ok ? "text-ok" : "text-coral"}`}>{msg.t}</p>}
      {edit && (
        <div className="panel vf mb-6 space-y-3 p-4" role="form" aria-label="Editor de reto">
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="lbl" htmlFor="ct">Tipo</label><select id="ct" className="field" value={edit.type} onChange={(e) => setEdit({ ...edit, type: e.target.value, json: TYPES.find((x) => x[0] === e.target.value)![2] })}>{TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
            <label className="flex items-end gap-2 pb-2"><input type="checkbox" checked={edit.active} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} /> Activo</label>
          </div>
          <div><label className="lbl" htmlFor="cp">Enunciado</label><textarea id="cp" className="field" rows={2} value={edit.prompt} onChange={(e) => setEdit({ ...edit, prompt: e.target.value })} /></div>
          <div><label className="lbl" htmlFor="cj">Datos y respuesta correcta (JSON; «answer» = índice desde 0 en tipos de opciones)</label><textarea id="cj" className="field font-mono text-sm" rows={6} value={edit.json} onChange={(e) => setEdit({ ...edit, json: e.target.value })} /></div>
          <div><label className="lbl" htmlFor="ce">Explicación (se muestra siempre)</label><textarea id="ce" className="field" rows={2} value={edit.explanation} onChange={(e) => setEdit({ ...edit, explanation: e.target.value })} /></div>
          <div className="flex gap-2"><button className="btn btn-primary" onClick={save} data-testid="save-challenge">Guardar</button><button className="btn" onClick={() => setEdit(null)}>Cancelar</button></div>
        </div>
      )}
      <ul className="divide-y divide-line border border-line bg-panel">
        {rows.map((c) => <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 p-3"><span className="min-w-0 flex-1"><span className="chip mr-2">{label(c.type)}</span>{!c.active && <span className="chip chip-coral mr-2">Inactivo</span>}<span className="text-sm">{c.prompt}</span></span>
          <span className="flex gap-2"><button className="btn btn-sm" onClick={() => open(c)}>Editar</button><button className="btn btn-sm" onClick={() => del(c.id!)}>Borrar</button></span></li>)}
      </ul>
    </div>
  );
}
