"use client";
import { useMemo, useState } from "react";
import { seriesParallel, type Load } from "@/simuladores/network";
import { fmt } from "@/simuladores/ohm";
import { SymbolInner } from "./Symbols";
import { Challenge } from "./Challenge";
import { CHALLENGES } from "@/lib/challenges";

export function SeriesParallelLab({ completed }: { completed: string[] }) {
  const [V, setV] = useState(6);
  const [ohms, setOhms] = useState([12, 12, 12]);
  const [n, setN] = useState(2);
  const [removed, setRemoved] = useState<boolean[]>([false, false, false]);
  const loads: Load[] = useMemo(() => ohms.slice(0, n).map((o, k) => ({ id: `L${k + 1}`, ohms: o, ratedV: 6, ratedW: 3, removed: removed[k] })), [ohms, n, removed]);
  const ser = useMemo(() => seriesParallel("serie", V, loads), [V, loads]);
  const par = useMemo(() => seriesParallel("paralelo", V, loads), [V, loads]);

  const Panel = ({ r, title, formula }: { r: ReturnType<typeof seriesParallel>; title: string; formula: string }) => (
    <section className="card" aria-label={title}>
      <h3 className="text-lg font-bold text-navy">{title}</h3>
      <svg viewBox={`0 0 ${60 + n * 90} 130`} className="my-2 w-full max-w-md" role="img" aria-label={`Esquema ${title}`}>
        {r.mode === "serie" ? <>
          <path d={`M20 50 V20 H${40 + n * 90} V110 H20 V80`} stroke="#102B4E" strokeWidth="3" fill="none" />
          <g transform="translate(-6 35) scale(.5)"><SymbolInner kind="battery" /></g>
          {r.loads.map((l, k) => <g key={k} transform={`translate(${30 + k * 90} -2) scale(.9)`}><SymbolInner kind="bulb" lit={l.brightness} burnt={false} /></g>)}
        </> : <>
          <path d={`M20 50 V20 H${40 + n * 90} M20 80 V110 H${40 + n * 90}`} stroke="#102B4E" strokeWidth="3" fill="none" />
          <g transform="translate(-6 35) scale(.5)"><SymbolInner kind="battery" /></g>
          {r.loads.map((l, k) => <g key={k}><path d={`M${60 + k * 90} 20 V38 M${60 + k * 90} 92 V110`} stroke="#102B4E" strokeWidth="3" /><g transform={`translate(${60 + k * 90 - 16} 38) scale(.5) rotate(90 32 32) rotate(-90 32 32)`}><circle cx="32" cy="32" r="22" fill={l.brightness > 0.03 ? `rgba(255,214,70,${Math.min(.3 + l.brightness * .7, 1)})` : "#EEF1F6"} stroke="#102B4E" strokeWidth="4" /><path d="M16 16l32 32M48 16L16 48" stroke="#102B4E" strokeWidth="4" /></g></g>)}
        </>}
        {r.loads.map((l, k) => <text key={k} x={r.mode === "serie" ? 62 + k * 90 : 60 + k * 90} y={r.mode === "serie" ? 70 : 108 + 14} fontSize="9" textAnchor="middle" fill="#65758B">{`L${k + 1}`}</text>)}
      </svg>
      <dl className="grid grid-cols-2 gap-2 text-sm"><dt className="text-slate">Resistencia equivalente</dt><dd className="font-bold text-navy" data-testid={`req-${r.mode}`}>{Number.isFinite(r.equivalent) ? fmt(r.equivalent) : "∞"} Ω</dd>
        <dt className="text-slate">Corriente total</dt><dd className="font-bold text-navy">{fmt(r.totalCurrent)} A</dd><dt className="text-slate">Potencia total</dt><dd className="font-bold text-navy">{fmt(r.totalPower)} W</dd></dl>
      <p className="mt-2 text-xs text-slate">{formula}</p>
      <table className="mt-3 w-full text-xs"><thead><tr className="text-left text-slate"><th>Bombilla</th><th>Tensión</th><th>Corriente</th><th>Brillo</th></tr></thead>
        <tbody>{r.loads.map((l) => <tr key={l.id} className="border-t border-navy/10"><td className="py-1 font-semibold">{l.id}</td><td>{fmt(l.voltage, 3)} V</td><td>{fmt(l.current, 3)} A</td><td>{l.active ? `${Math.round(l.brightness * 100)} %${l.brightness > 1.3 ? " ⚠ sobrecarga" : ""}` : "apagada"}</td></tr>)}</tbody></table>
      {r.openCircuit && <p className="mt-2 rounded-lg bg-gold-100 p-2 text-xs text-navy">{r.mode === "serie" ? "Circuito abierto: al faltar una bombilla en serie se interrumpe el camino y se apagan todas." : "No hay ninguna bombilla conectada."}</p>}
    </section>
  );

  return (
    <div className="space-y-4">
      <div className="card grid gap-4 sm:grid-cols-4">
        <label className="sm:col-span-2 text-sm font-medium text-navy">Tensión de la fuente: <strong>{V} V</strong><input type="range" min={1} max={24} step={1} value={V} onChange={(e) => setV(Number(e.target.value))} className="mt-2 w-full" aria-label="Tensión de la fuente" /></label>
        <label className="text-sm font-medium text-navy">Nº de bombillas<select className="input mt-1" value={n} onChange={(e) => setN(Number(e.target.value))}>{[2, 3].map((k) => <option key={k}>{k}</option>)}</select></label>
        <div className="text-xs text-slate">Cada bombilla toma como referencia 6 V / 3 W (brillo 100 % = 3 W).</div>
        {ohms.slice(0, n).map((o, k) => (
          <div key={k} className="rounded-lg border border-navy/10 p-3"><label className="text-sm font-medium text-navy">Resistencia L{k + 1}: <strong>{o} Ω</strong><input type="range" min={3} max={100} value={o} onChange={(e) => setOhms(ohms.map((x, j) => (j === k ? Number(e.target.value) : x)))} className="mt-2 w-full" aria-label={`Resistencia de la bombilla ${k + 1}`} /></label>
            <label className="mt-1 flex items-center gap-2 text-xs"><input type="checkbox" checked={removed[k]} onChange={(e) => setRemoved(removed.map((x, j) => (j === k ? e.target.checked : x)))} />Quitar bombilla L{k + 1} (simula que se funde)</label></div>))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2"><Panel r={ser} title="Conexión en SERIE" formula="Req = R1 + R2 + …  ·  misma corriente en todas  ·  la tensión se reparte (V = V1 + V2 + …)" />
        <Panel r={par} title="Conexión en PARALELO" formula="1/Req = 1/R1 + 1/R2 + …  ·  misma tensión en todas  ·  la corriente se reparte (I = I1 + I2 + …)" /></div>
      <div className="card text-sm text-slate"><strong className="text-navy">Comprueba:</strong> con valores iguales, en serie cada bombilla recibe una fracción de la tensión y luce menos; en paralelo todas reciben la tensión completa. Si quitas una bombilla, en serie se apagan todas; en paralelo, solo esa.</div>
      {CHALLENGES.filter((c) => c.sim === "serie-paralelo").map((c) => <Challenge key={c.id} id={c.id} title={c.title} text={c.text} done={completed.includes(c.id)} answerUnit="Ω" />)}
    </div>
  );
}
