"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { call } from "@/lib/client";
type C = { id: number; title: string; summary: string; price_eur: number | null; price_note: string; hotmart_product_name: string; status: string };
export function CourseAdmin({ rows }: { rows: C[] }) {
  const r = useRouter(); const [msg, setMsg] = useState("");
  return (<div className="space-y-4"><p role="status" className="text-sm text-ink2">{msg}</p>{rows.map((c) => <CourseRow key={c.id} c={c} onSave={async (v) => { const x = await call(`/api/admin/courses/${c.id}`, "PUT", v); setMsg(x.ok ? `«${v.title}» guardado` : x.data.error ?? "Error"); r.refresh(); }} />)}</div>);
}
function CourseRow({ c, onSave }: { c: C; onSave: (v: any) => void }) {
  const [v, setV] = useState({ title: c.title, summary: c.summary, price_eur: c.price_eur === null ? "" : String(c.price_eur), price_note: c.price_note, hotmart_product_name: c.hotmart_product_name });
  return (<div className="panel p-4"><div className="grid gap-3 sm:grid-cols-2">
    <div><label className="lbl" htmlFor={`ti${c.id}`}>Título</label><input id={`ti${c.id}`} className="field" value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} /></div>
    <div><label className="lbl" htmlFor={`pr${c.id}`}>Precio (€)</label><input id={`pr${c.id}`} className="field" inputMode="decimal" value={v.price_eur} onChange={(e) => setV({ ...v, price_eur: e.target.value.replace(",", ".") })} /></div>
    <div><label className="lbl" htmlFor={`pn${c.id}`}>Nota de precio</label><input id={`pn${c.id}`} className="field" value={v.price_note} onChange={(e) => setV({ ...v, price_note: e.target.value })} /></div>
    <div><label className="lbl" htmlFor={`hm${c.id}`}>Producto en Hotmart</label><input id={`hm${c.id}`} className="field" value={v.hotmart_product_name} onChange={(e) => setV({ ...v, hotmart_product_name: e.target.value })} /></div></div>
    <button className="btn btn-primary btn-sm mt-3" onClick={() => onSave(v)}>Guardar</button></div>);
}
