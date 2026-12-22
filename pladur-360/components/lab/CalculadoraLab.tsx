"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Printer, Trash2 } from "lucide-react";
import SheetBanner from "@/components/SheetBanner";
import { calcularMateriales, type Hueco } from "@/lib/calculator";
import type { SystemSheetParams } from "@/lib/sheets";

interface SheetRow { id: number; slug: string; name: string; verified: boolean; source_doc: string | null; params: SystemSheetParams }
const num = (s: string) => { const n = Number(String(s).replace(",", ".")); return Number.isFinite(n) ? n : NaN; };
const fmt = (n: number | null, unit: string) => (n === null ? "—" : `${Number.isInteger(n) ? n : n.toFixed(2).replace(".", ",")} ${unit}`);

export default function CalculadoraLab({ sheets }: { sheets: SheetRow[] }) {
  const [slug, setSlug] = useState(sheets[0]?.slug ?? "");
  const sheet = sheets.find((s) => s.slug === slug) ?? sheets[0];
  const [L, setL] = useState("4,5"); const [H, setH] = useState("2,6");
  const [caras, setCaras] = useState<1 | 2>(2); const [capas, setCapas] = useState(1);
  const [huecos, setHuecos] = useState<Array<{ ancho: string; alto: string; puerta: boolean }>>([]);
  const [d, setD] = useState({ placaPct: "0", perfileriaPct: "0", aislamientoPct: "0", tornilleriaPct: "0" });
  const reported = useRef(false);

  const capasMax = sheet.params.capasMax;
  const res = useMemo(() => calcularMateriales(sheet.params, {
    longitudM: num(L), alturaM: num(H), caras, capas: Math.min(capas, capasMax) === capas ? capas : capasMax,
    huecos: huecos.map((h): Hueco => ({ anchoM: num(h.ancho), altoM: num(h.alto), puerta: h.puerta })),
    desperdicio: { placaPct: num(d.placaPct), perfileriaPct: num(d.perfileriaPct), aislamientoPct: num(d.aislamientoPct), tornilleriaPct: num(d.tornilleriaPct) },
  }), [sheet, L, H, caras, capas, capasMax, huecos, d]);
  useEffect(() => { if (res.ok && !reported.current) { reported.current = true; fetch("/api/lab", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tool: "calculadora", detail: { sheet: slug } }) }); } }, [res.ok, slug]);

  const row = (label: string, el: React.ReactNode) => (<div><label className="label">{label}</label>{el}</div>);
  return (
    <div className="space-y-3">
      <div className="card"><label className="label" htmlFor="calc-sheet">Ficha de sistema</label>
        <select id="calc-sheet" className="input" value={slug} data-testid="calc-sheet" onChange={(e) => { setSlug(e.target.value); setCapas(1); }}>{sheets.map((x) => (<option key={x.slug} value={x.slug}>{x.name}{x.verified ? " (verificada)" : " (demo)"}</option>))}</select>
        <p className="mt-1 text-xs text-slate-600">Los parámetros (placa, separaciones, fijación, aislamiento) se leen de la ficha; el profesorado puede editarlas en el panel administrativo con su documentación de origen.</p></div>
      <SheetBanner verified={sheet.verified} source={sheet.source_doc} name={sheet.name} />
      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <section className="card space-y-3" aria-label="Datos de entrada">
          <h2 className="font-extrabold">Datos de la pared</h2>
          <div className="grid grid-cols-2 gap-3">
            {row("Longitud (m)", <input className="input" inputMode="decimal" value={L} onChange={(e) => setL(e.target.value)} data-testid="calc-L" />)}
            {row("Altura (m)", <input className="input" inputMode="decimal" value={H} onChange={(e) => setH(e.target.value)} data-testid="calc-H" />)}
            {row("Caras revestidas", <select className="input" value={caras} onChange={(e) => setCaras(Number(e.target.value) as 1 | 2)} data-testid="calc-caras"><option value={1}>1</option><option value={2}>2</option></select>)}
            {row("Capas de placa por cara", <select className="input" value={capas} onChange={(e) => setCapas(Number(e.target.value))} data-testid="calc-capas">{Array.from({ length: capasMax }).map((_, i) => (<option key={i} value={i + 1}>{i + 1}</option>))}</select>)}
          </div>
          <div>
            <div className="flex items-center justify-between"><h3 className="font-bold">Aberturas y huecos</h3>
              <button className="btn btn-ghost py-1 text-sm" onClick={() => setHuecos([...huecos, { ancho: "0,9", alto: "2,1", puerta: true }])} data-testid="add-hueco"><Plus size={14} />Añadir</button></div>
            {huecos.map((h, i) => (
              <div key={i} className="mt-2 grid grid-cols-[1fr_1fr_auto_auto] items-end gap-2">
                <div><label className="label">Ancho (m)</label><input className="input" value={h.ancho} onChange={(e) => setHuecos(huecos.map((x, j) => j === i ? { ...x, ancho: e.target.value } : x))} data-testid={`hueco-ancho-${i}`} /></div>
                <div><label className="label">Alto (m)</label><input className="input" value={h.alto} onChange={(e) => setHuecos(huecos.map((x, j) => j === i ? { ...x, alto: e.target.value } : x))} /></div>
                <label className="pb-2 text-xs font-semibold"><input type="checkbox" checked={h.puerta} onChange={(e) => setHuecos(huecos.map((x, j) => j === i ? { ...x, puerta: e.target.checked } : x))} /> Puerta</label>
                <button aria-label="Quitar hueco" className="btn-icon mb-0.5" onClick={() => setHuecos(huecos.filter((_, j) => j !== i))}><Trash2 size={16} /></button>
              </div>))}
            {!huecos.length && <p className="mt-1 text-xs text-slate-500">Sin huecos.</p>}
          </div>
          <div>
            <h3 className="font-bold">Desperdicio configurable (%)</h3>
            <p className="text-xs text-slate-500">Por defecto 0 %: es una decisión tuya o de tu documentación, no un valor recomendado.</p>
            <div className="mt-1 grid grid-cols-2 gap-2">
              {([["placaPct", "Placa"], ["perfileriaPct", "Perfilería"], ["aislamientoPct", "Aislamiento"], ["tornilleriaPct", "Tornillería"]] as const).map(([k, l]) => (
                <div key={k}><label className="label">{l}</label><input className="input" inputMode="decimal" value={d[k]} onChange={(e) => setD({ ...d, [k]: e.target.value })} data-testid={`calc-d-${k}`} /></div>))}
            </div>
          </div>
        </section>
        <section className="space-y-3" aria-live="polite">
          {res.errores.length > 0 && <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800" data-testid="calc-errors"><b>Revisa los datos:</b><ul className="list-disc pl-5">{res.errores.map((e, i) => (<li key={i}>{e}</li>))}</ul></div>}
          {res.ok && (
            <div className="card overflow-x-auto" id="resumen">
              <div className="flex items-center justify-between"><h2 className="text-xl font-extrabold">Resumen de materiales</h2><button className="btn btn-ghost no-print py-1 text-sm" onClick={() => window.print()}><Printer size={14} />Imprimir</button></div>
              <table className="mt-2 w-full text-sm" data-testid="calc-table"><thead><tr className="border-b text-left text-slate-500"><th className="py-1 pr-2">Concepto</th><th className="pr-2">Resultado</th><th>Fórmula</th></tr></thead>
                <tbody>{res.lineas.map((l, i) => (<tr key={i} className={`border-b border-slate-100 align-top ${l.concepto.startsWith("Número") || l.concepto.startsWith("Paneles") || l.concepto.startsWith("Tornillería") || l.concepto.startsWith("Canales (piezas") ? "bg-amber-50 font-semibold" : ""}`}><td className="py-1.5 pr-2">{l.concepto}</td><td className="whitespace-nowrap pr-2 font-bold" data-testid={`res-${l.concepto}`}>{fmt(l.valor, l.unidad)}</td><td className="font-mono text-xs text-slate-600">{l.formula}{l.nota ? ` · ${l.nota}` : ""}</td></tr>))}</tbody></table>
              {res.faltantes.length > 0 && <div className="mt-3 rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm" data-testid="calc-missing"><b>Datos no definidos en la ficha (no se calculan ni se inventan):</b><ul className="list-disc pl-5">{res.faltantes.map((f, i) => (<li key={i}>{f}</li>))}</ul></div>}
            </div>
          )}
          {!res.ok && res.errores.length === 0 && res.faltantes.length > 0 && <div className="rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm"><b>Faltan datos en la ficha:</b><ul className="list-disc pl-5">{res.faltantes.map((f, i) => (<li key={i}>{f}</li>))}</ul></div>}
          {res.ok && res.faltantes.length > 0 && res.lineas.length < 6 && null}
          <div className="card text-sm"><h3 className="font-extrabold">Hipótesis utilizadas</h3><ul className="mt-1 list-disc pl-5">{(res.hipotesis.length ? res.hipotesis : ["Introduce datos válidos para ver las hipótesis."]).map((h, i) => (<li key={i}>{h}</li>))}</ul>
            <h3 className="mt-3 font-extrabold">Limitaciones del cálculo</h3><ul className="mt-1 list-disc pl-5">{res.limitaciones.map((h, i) => (<li key={i}>{h}</li>))}</ul></div>
          <p className="rounded-lg bg-[#182B3A] p-3 text-sm font-semibold text-white" data-testid="calc-aviso">⚠️ {res.aviso}</p>
        </section>
      </div>
    </div>
  );
}
