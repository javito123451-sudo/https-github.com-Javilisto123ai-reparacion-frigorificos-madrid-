"use client";
import { useMemo, useState } from "react";
import { measureVoltage, measureCurrent, measureResistance, type Mode, type Point, type Branch } from "@/simuladores/multimeter";
import { Challenge } from "./Challenge";
import { CHALLENGES } from "@/lib/challenges";

const POINTS: Point[] = ["A", "B", "C"];
const MODES: { id: Mode; label: string; unit: string }[] = [{ id: "V", label: "Tensión (V)", unit: "voltios" }, { id: "I", label: "Intensidad (A)", unit: "amperios" }, { id: "R", label: "Resistencia (Ω)", unit: "ohmios" }];

export function MultimeterLab({ completed }: { completed: string[] }) {
  const [mode, setMode] = useState<Mode>("V");
  const [red, setRed] = useState<Point>("B"); const [black, setBlack] = useState<Point>("C");
  const [branch, setBranch] = useState<Branch>("principal");
  const [comp, setComp] = useState<"R1" | "R2" | "R3" | "R2‖R3" | "total">("R2");
  const [batt, setBatt] = useState(true);
  const reading = useMemo(() => mode === "V" ? measureVoltage(red, black, batt) : mode === "I" ? measureCurrent(branch, batt) : measureResistance(comp, batt), [mode, red, black, branch, comp, batt]);
  const hi = (a: Point[]) => (p: Point) => a.includes(p);
  const probe = hi(mode === "V" ? [red, black] : []);
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-gold bg-gold-100 p-3 text-sm text-navy"><strong>Aviso de seguridad:</strong> este polímetro es solo una simulación educativa. En la realidad, medir en instalaciones o equipos requiere formación, instrumentos homologados y procedimientos de seguridad; nunca midas resistencia con tensión presente ni uses estas explicaciones como guía de trabajo.</div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <h3 className="mb-2 font-bold text-navy">Circuito de práctica</h3>
          <svg viewBox="0 0 420 260" className="w-full" role="img" aria-label="Circuito de práctica: batería de 12 voltios, R1 de 100 ohmios en serie con R2 de 200 y R3 de 300 en paralelo">
            <g fill="none" stroke="#102B4E" strokeWidth="3.5" strokeLinecap="round"><path d="M40 90 V40 H150 M210 40 H300 V70 M300 70 V200 M300 140 H210 M300 70 H300" /><path d="M40 170 V230 H300 V200" /><path d="M300 70 H240 V100 M240 160 V230" /><path d="M360 70 V100 M360 160 V230 M300 70 H360 M300 230 H360 M300 230 V200" /></g>
            <g stroke="#102B4E" strokeWidth="3"><line x1="22" y1="90" x2="58" y2="90" /><line x1="30" y1="110" x2="50" y2="110" strokeWidth="7" /></g><text x="64" y="96" fontSize="13" fill="#D9484E" fontWeight="800">+ 12 V</text>
            <rect x="150" y="26" width="60" height="28" fill="#fff" stroke="#102B4E" strokeWidth="3" /><text x="180" y="45" fontSize="13" textAnchor="middle" fontWeight="700" fill="#102B4E">R1 100 Ω</text>
            <rect x="226" y="100" width="28" height="60" fill="#fff" stroke="#102B4E" strokeWidth="3" /><text x="240" y="135" fontSize="11" textAnchor="middle" fontWeight="700" fill="#102B4E" transform="rotate(-90 240 130)">R2 200 Ω</text>
            <rect x="346" y="100" width="28" height="60" fill="#fff" stroke="#102B4E" strokeWidth="3" /><text x="360" y="135" fontSize="11" textAnchor="middle" fontWeight="700" fill="#102B4E" transform="rotate(-90 360 130)">R3 300 Ω</text>
            {[["A", 40, 40], ["B", 300, 70], ["C", 300, 230]].map(([n, x, y]) => <g key={n as string}><circle cx={x as number} cy={y as number} r="11" fill={probe(n as Point) ? "#D8B66A" : "#fff"} stroke="#102B4E" strokeWidth="3" /><text x={x as number} y={(y as number) + 4} fontSize="12" textAnchor="middle" fontWeight="800" fill="#102B4E">{n as string}</text></g>)}
            {!batt && <text x="40" y="150" fontSize="11" fill="#B4333A" fontWeight="700">batería desconectada</text>}
          </svg>
        </div>
        <div className="card">
          <div className="mb-4 rounded-2xl bg-navy-800 p-4 shadow-inner">
            <div className="rounded-lg bg-[#C9D6B5] p-4 text-right font-mono text-navy shadow-inner" aria-live="polite" aria-label="Pantalla del polímetro"><div className="text-xs opacity-60">{MODES.find((m) => m.id === mode)!.label}</div><div data-testid="dmm" className="text-4xl font-bold">{reading.display}</div></div>
            <div role="radiogroup" aria-label="Función del polímetro" className="mt-3 flex gap-2">{MODES.map((m) => <button key={m.id} role="radio" aria-checked={mode === m.id} onClick={() => setMode(m.id)} className={`flex-1 rounded-lg px-2 py-2 text-sm font-bold ${mode === m.id ? "bg-gold text-navy" : "bg-white/10 text-white"}`}>{m.id === "R" ? "Ω" : m.id}</button>)}</div>
          </div>
          {mode === "V" && <div className="grid grid-cols-2 gap-3"><label className="label">Punta roja (+)<select className="input mt-1" value={red} onChange={(e) => setRed(e.target.value as Point)}>{POINTS.map((p) => <option key={p}>{p}</option>)}</select></label>
            <label className="label">Punta negra (COM)<select className="input mt-1" value={black} onChange={(e) => setBlack(e.target.value as Point)}>{POINTS.map((p) => <option key={p}>{p}</option>)}</select></label></div>}
          {mode === "I" && <label className="label">Intercalar el amperímetro en serie en:<select className="input mt-1" value={branch} onChange={(e) => setBranch(e.target.value as Branch)}><option value="principal">Rama principal (R1)</option><option value="R2">Rama de R2</option><option value="R3">Rama de R3</option></select></label>}
          {mode === "R" && <div className="space-y-3"><label className="label">Elemento a medir<select className="input mt-1" value={comp} onChange={(e) => setComp(e.target.value as any)}><option value="R1">R1</option><option value="R2">R2</option><option value="R3">R3</option><option value="R2‖R3">R2 ‖ R3</option><option value="total">Total vista por la batería</option></select></label></div>}
          <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={batt} onChange={(e) => setBatt(e.target.checked)} />Batería virtual conectada</label>
          {reading.warning && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-bad">{reading.warning}</p>}
          <div className="mt-3 rounded-lg bg-navy-50 p-3 text-sm"><strong className="text-navy">¿Qué estás midiendo?</strong><p className="mt-1 text-slate">{reading.meaning}</p></div>
        </div>
      </div>
      {CHALLENGES.filter((c) => c.sim === "polimetro").map((c) => <Challenge key={c.id} id={c.id} title={c.title} text={c.text} done={completed.includes(c.id)} answerUnit="V" />)}
    </div>
  );
}
