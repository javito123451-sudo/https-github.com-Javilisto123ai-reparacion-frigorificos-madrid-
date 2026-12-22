"use client";
import { useMemo, useState } from "react";
import { calcCredits } from "@/lib/credits";

export function CreditsCalc() {
  const [v, setV] = useState({ monthly: "1000", perClip: "20", attempts: "3", clips: "4" });
  const r = useMemo(() => calcCredits({ monthly: Number(v.monthly), perClip: Number(v.perClip), attempts: Number(v.attempts), clips: Number(v.clips) }), [v]);
  const F = [
    ["monthly", "Créditos al mes"], ["perClip", "Créditos por clip"], ["attempts", "Intentos por clip bueno"], ["clips", "Clips por vídeo"],
  ] as const;
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="panel p-4 sm:p-5">
        <p className="mb-4 text-sm text-ink2">Valores de ejemplo inventados. Los créditos reales de cada herramienta están en <b>Biblioteca → Herramientas</b>, con su fuente y fecha.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {F.map(([k, l]) => (
            <div key={k}><label className="lbl" htmlFor={`cc-${k}`}>{l}</label>
              <input id={`cc-${k}`} className="field" inputMode="numeric" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value.replace(/[^\d]/g, "") })} /></div>
          ))}
        </div>
      </div>
      <div className="panel p-4 sm:p-5" aria-live="polite">
        {!r.ok ? <p role="alert" className="text-coral" data-testid="calc-error">{r.error}</p> : (
          <div data-testid="calc-result">
            <p className="text-ink2">Puedes hacer</p>
            <p className="font-display text-5xl text-cyan"><span data-testid="calc-videos">{r.videos}</span> <span className="text-2xl text-ink">{r.videos === 1 ? "vídeo" : "vídeos"} al mes</span></p>
            <p className="mt-1 text-ink2">Coste por vídeo: <b className="text-ink" data-testid="calc-cost">{r.costPerVideo}</b> créditos · Sobran <b className="text-ink" data-testid="calc-left">{r.leftover}</b> créditos</p>
            <p className="mt-4 border-l-2 border-cyan bg-panel2 p-3 text-sm">{r.formula}</p>
            <ol className="mt-3 space-y-1 text-sm">{r.steps.map((s) => <li key={s} className="font-mono text-ink">{s}</li>)}</ol>
          </div>
        )}
      </div>
    </div>
  );
}
