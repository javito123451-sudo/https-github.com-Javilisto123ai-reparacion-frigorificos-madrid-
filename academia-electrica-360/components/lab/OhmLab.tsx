"use client";
import { useMemo, useState } from "react";
import { solveOhm, fmt, type OhmTarget } from "@/simuladores/ohm";
import { Challenge } from "./Challenge";
import { CHALLENGES } from "@/lib/challenges";

const NAMES = { V: "Tensión (V)", I: "Intensidad (I)", R: "Resistencia (R)" } as const;
const clean = (s: string) => (s.trim() === "" ? undefined : Number(s.replace(",", ".")));

export function OhmLab({ completed }: { completed: string[] }) {
  const [target, setTarget] = useState<OhmTarget>("I");
  const [v, setV] = useState("12"); const [i, setI] = useState("0.25"); const [r, setR] = useState("48");
  const [iu, setIu] = useState(1); const [ru, setRu] = useState(1);
  const given = { V: clean(v), I: (clean(i) ?? NaN) * iu, R: (clean(r) ?? NaN) * ru };
  if (clean(i) === undefined) given.I = NaN as number; if (clean(r) === undefined) given.R = NaN as number;
  const res = useMemo(() => solveOhm(target, given), [target, v, i, r, iu, ru]); // eslint-disable-line react-hooks/exhaustive-deps

  const field = (k: OhmTarget, val: string, set: (s: string) => void, unit: string, extra?: React.ReactNode) => (
    <div className={k === target ? "opacity-60" : ""}>
      <label className="label" htmlFor={`o-${k}`}>{NAMES[k]}</label>
      {k === target ? <div className="input flex items-center bg-gold-100 font-bold">{res.ok ? fmt(res.value!) : "—"} <span className="ml-auto text-slate">{unit}</span></div> :
        <div className="flex gap-2"><input id={`o-${k}`} inputMode="decimal" className="input" value={val} onChange={(e) => set(e.target.value)} />{extra ?? <span className="flex items-center px-2 font-semibold text-navy">{unit}</span>}</div>}
    </div>);

  // Gráfica V–I de la resistencia actual
  const Rn = target === "R" ? res.value : given.R; const Ra = Number.isFinite(Rn) && (Rn as number) > 0 ? (Rn as number) : null;
  const Imax = Ra ? Math.max(1e-9, ...[target === "I" ? res.value ?? 0 : given.I || 0].map((x) => x * 1.6), (given.V ?? 12) / Ra * 1.0) : 1;
  const pointI = target === "I" ? res.value : given.I; const pointV = target === "V" ? res.value : given.V;
  const px = (x: number) => 40 + (x / Imax) * 300, py = (y: number) => 190 - (y / (Imax * (Ra ?? 1))) * 160;

  return (
    <div className="space-y-4">
      <div role="radiogroup" aria-label="Magnitud a calcular" className="flex flex-wrap gap-2">
        <span className="self-center text-sm font-semibold text-navy">Calcular:</span>
        {(["V", "I", "R"] as OhmTarget[]).map((k) => <button key={k} role="radio" aria-checked={target === k} onClick={() => setTarget(k)} className={target === k ? "btn-primary" : "btn-ghost"}>{NAMES[k]}</button>)}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card space-y-4">
          <div className="rounded-xl bg-navy p-4 text-center text-white"><div className="text-3xl font-extrabold tracking-wide">V = I × R</div><div className="mt-1 text-xs text-white/70">Tensión (V) = Intensidad (A) × Resistencia (Ω)</div></div>
          {field("V", v, setV, "V")}
          {field("I", i, setI, "A", <select aria-label="Unidad de intensidad" className="input !w-24" value={iu} onChange={(e) => setIu(Number(e.target.value))}><option value={1}>A</option><option value={0.001}>mA</option></select>)}
          {field("R", r, setR, "Ω", <select aria-label="Unidad de resistencia" className="input !w-24" value={ru} onChange={(e) => setRu(Number(e.target.value))}><option value={1}>Ω</option><option value={1000}>kΩ</option></select>)}
          <p className="text-xs text-slate">Modifica dos magnitudes y el simulador calcula la tercera. Valores solo positivos.</p>
        </div>
        <div className="card" aria-live="polite">
          {!res.ok ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-bad">{res.error}</p> : <>
            <div className="text-xs font-semibold uppercase tracking-wide text-slate">Resultado</div>
            <div className="text-4xl font-extrabold text-navy" data-testid="ohm-result">{fmt(res.value!)} <span className="text-2xl text-gold-700">{res.unit}</span></div>
            <div className="mt-1 text-sm text-slate">Fórmula utilizada: <strong className="text-navy">{res.formula}</strong></div>
            <h3 className="mb-1 mt-4 font-bold text-navy">Desarrollo del cálculo</h3>
            <ol className="list-decimal space-y-1 pl-5 text-sm">{res.steps.map((s, k) => <li key={k}>{s}</li>)}</ol>
            <h3 className="mb-1 mt-4 font-bold text-navy">Explicación</h3><p className="text-sm text-slate">{res.explanation}</p>
            {res.power !== undefined && <p className="mt-2 text-sm text-slate">Potencia disipada: P = V × I = <strong className="text-navy">{fmt(res.power)} W</strong></p>}
            {Ra && pointI !== undefined && pointV !== undefined && Number.isFinite(pointI) && Number.isFinite(pointV) && (
              <svg viewBox="0 0 380 220" className="mt-4 w-full rounded-lg bg-navy-50" role="img" aria-label="Gráfica tensión frente a intensidad: recta de pendiente R">
                <line x1="40" y1="190" x2="350" y2="190" stroke="#102B4E" /><line x1="40" y1="190" x2="40" y2="20" stroke="#102B4E" />
                <line x1="40" y1="190" x2={px(Imax)} y2={py(Imax * Ra)} stroke="#D8B66A" strokeWidth="3" />
                <circle cx={Math.min(px(pointI), 345)} cy={Math.max(py(pointV), 22)} r="6" fill="#102B4E" />
                <text x="350" y="206" fontSize="11" textAnchor="end" fill="#65758B">I (A)</text><text x="44" y="16" fontSize="11" fill="#65758B">V (V)</text>
                <text x="190" y="40" fontSize="11" fill="#102B4E">Pendiente = R = {fmt(Ra)} Ω</text></svg>)}
          </>}
        </div>
      </div>
      {CHALLENGES.filter((c) => c.sim === "ohm").map((c) => <Challenge key={c.id} id={c.id} title={c.title} text={c.text} done={completed.includes(c.id)} answerUnit="A" />)}
    </div>
  );
}
