"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { call } from "./api";

const FIELDS: Array<[string, string, string]> = [
  ["placa.anchoMm", "Ancho de placa (mm)", "num"], ["placa.altoMm", "Alto de placa (mm)", "num"], ["placa.espesorMm", "Espesor de placa (mm)", "num"],
  ["perfileria.separacionMontantesMm", "Separación entre montantes (mm)", "num"], ["perfileria.longitudMontanteMm", "Longitud comercial del montante (mm)", "num"], ["perfileria.longitudCanalMm", "Longitud comercial del canal (mm)", "num"], ["perfileria.montantesExtraPorHueco", "Montantes adicionales por hueco", "num"],
  ["fijacion.separacionTornillosCapa1Mm", "Separación de tornillos, 1.ª capa (mm)", "num"], ["fijacion.separacionTornillosCapa2Mm", "Separación de tornillos, 2.ª capa (mm)", "num"],
  ["aislamiento.anchoPanelMm", "Aislamiento: ancho de panel (mm)", "num"], ["aislamiento.largoPanelMm", "Aislamiento: largo de panel (mm)", "num"], ["aislamiento.espesorMm", "Aislamiento: espesor (mm)", "num"],
  ["juntas.consumoPastaKgPorM", "Pasta de juntas (kg por metro de junta)", "num"], ["juntas.consumoCintaMPorMJunta", "Cinta (m por metro de junta)", "num"],
];
const get = (o: any, path: string) => path.split(".").reduce((a, k) => a?.[k], o);
const set = (o: any, path: string, v: any) => { const ks = path.split("."); const c = structuredClone(o); let t = c; ks.slice(0, -1).forEach((k) => (t = t[k])); t[ks.at(-1)!] = v; return c; };

export default function SheetsAdmin({ sheets, isAdmin }: { sheets: any[]; isAdmin: boolean }) {
  return (<div className="space-y-4">{sheets.map((s) => (<SheetForm key={s.id} sheet={s} isAdmin={isAdmin} />))}</div>);
}

function SheetForm({ sheet, isAdmin }: { sheet: any; isAdmin: boolean }) {
  const r = useRouter();
  const [p, setP] = useState(sheet.params); const [name, setName] = useState<string>(sheet.name); const [verified, setVerified] = useState<boolean>(sheet.verified); const [src, setSrc] = useState<string>(sheet.source_doc ?? "");
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  async function save() {
    const res = await call("PATCH", `/api/admin/sheets/${sheet.id}`, { name, verified, source_doc: src.trim() || null, params: p });
    setMsg({ ok: res.ok, t: res.ok ? "Ficha guardada." : res.data.error }); if (res.ok) r.refresh();
  }
  return (
    <details className="card" data-testid={`sheet-${sheet.slug}`}><summary className="cursor-pointer font-extrabold">{name} <span className={`badge ml-2 ${verified ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}`}>{verified ? "verificada" : "sin verificar"}</span></summary>
      <div className="mt-3 space-y-3">
        <div><label className="label">Nombre</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="grid gap-3 md:grid-cols-2">{FIELDS.map(([path, label]) => (<div key={path}><label className="label">{label}</label>
          <input className="input" inputMode="decimal" value={get(p, path) ?? ""} placeholder="no documentado" data-testid={`f-${path}`} onChange={(e) => setP(set(p, path, e.target.value === "" ? null : Number(e.target.value.replace(",", "."))))} /></div>))}
          <div><label className="label">Capas máximas por cara</label><input className="input" value={p.capasMax} inputMode="numeric" onChange={(e) => setP({ ...p, capasMax: Number(e.target.value) || 1 })} /></div>
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={p.aislamiento.incluido} onChange={(e) => setP(set(p, "aislamiento.incluido", e.target.checked))} />El sistema incluye aislamiento</label></div>
        <div><label className="label">Documentación técnica de origen (fabricante, documento, versión, página)</label><input className="input" value={src} onChange={(e) => setSrc(e.target.value)} placeholder="Ej.: «Manual técnico del fabricante X, ed. 2025, p. 34»" data-testid="f-source" /></div>
        <label className={`flex items-center gap-2 text-sm font-semibold ${isAdmin ? "" : "opacity-50"}`}><input type="checkbox" disabled={!isAdmin} checked={verified} onChange={(e) => setVerified(e.target.checked)} data-testid="f-verified" />Ficha verificada con la documentación (solo administrador)</label>
        <div className="flex items-center gap-3"><button className="btn btn-dark" onClick={save} data-testid="sheet-save">Guardar ficha</button>{msg && <p role="status" className={`text-sm font-semibold ${msg.ok ? "text-emerald-700" : "text-red-700"}`}>{msg.t}</p>}</div>
      </div></details>);
}
