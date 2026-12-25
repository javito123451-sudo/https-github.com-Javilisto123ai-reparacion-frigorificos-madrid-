"use client";
import { useState } from "react";
import { ELEMENTS } from "@/lib/elements";
import { call } from "@/lib/client";
import type { ReviewResult } from "@/lib/reviewer";

type Resp = ReviewResult & { llm?: { feedback: string } | null; llmNote?: string; llmAvailable: boolean; llmUsedToday: number; llmDailyLimit: number };
const EXAMPLE = "Un perro en la playa";

export function PromptReviewer() {
  const [text, setText] = useState("");
  const [res, setRes] = useState<Resp | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [useModel, setUseModel] = useState(false);

  async function review() {
    setBusy(true); setErr("");
    const r = await call<Resp>("/api/lab/review", "POST", { text, useModel });
    setBusy(false);
    if (r.ok) setRes(r.data as Resp); else setErr(r.data.error ?? "No se pudo revisar");
  }
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="panel p-4 sm:p-5">
        <label htmlFor="rv-text" className="lbl">Pega tu prompt</label>
        <textarea id="rv-text" className="field" rows={7} maxLength={4000} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ej.: Un perro en la playa" />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button className="btn btn-primary" onClick={review} disabled={busy || !text.trim()}>{busy ? "Revisando…" : "Revisar prompt"}</button>
          <button className="btn btn-sm" onClick={() => setText(EXAMPLE)}>Probar con un ejemplo flojo</button>
        </div>
        <label className="mt-4 flex items-start gap-2 text-sm text-ink2">
          <input type="checkbox" className="mt-1" checked={useModel} onChange={(e) => setUseModel(e.target.checked)} />
          <span>Pedir también una revisión con modelo de lenguaje <em>(opcional, con límite diario por alumno; ahora mismo solo funcionan las reglas gratuitas)</em></span>
        </label>
        {err && <p role="alert" className="mt-3 text-sm text-coral">{err}</p>}
      </div>
      <div className="panel p-4 sm:p-5" aria-live="polite">
        {!res ? <p className="text-ink2">Aquí verás qué elementos tiene tu prompt y cuáles le faltan.</p> : (
          <div data-testid="review-result">
            <p className="font-display text-3xl text-cyan"><span data-testid="review-score">{res.score}</span><span className="text-ink2 text-xl"> / 7</span></p>
            <p className="mb-3">{res.verdict}</p>
            <ul className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {ELEMENTS.map((e) => <li key={e.id} className={`chip justify-center ${res.found.includes(e.id) ? "chip-ok" : "chip-coral"}`}>{res.found.includes(e.id) ? "✓" : "✗"} {e.label}</li>)}
            </ul>
            {res.warnings.map((w) => <p key={w} className="mb-2 border-l-2 border-coral pl-3 text-sm text-ink">{w}</p>)}
            {res.suggestions.length > 0 && <h4 className="mb-2 mt-3 font-display text-cyan">Cómo añadir lo que falta</h4>}
            <ul className="space-y-3">
              {res.suggestions.map((s) => (
                <li key={s.element} className="panel2 p-3 text-sm"><b className="text-ink">{s.label}.</b> {s.tip}<br /><span className="text-ink2">Ejemplo: </span><span className="text-cyan">«{s.example}»</span></li>
              ))}
            </ul>
            {res.llmNote && <p className="mt-3 text-sm text-ink2">{res.llmNote}</p>}
            {res.llm && <p className="mt-3 border border-line p-3 text-sm">{res.llm.feedback}</p>}
            <p className="mt-4 text-xs text-ink2">Revisión por reglas y palabras clave: es una ayuda, no una nota. Puede equivocarse con frases muy originales.</p>
          </div>
        )}
      </div>
    </div>
  );
}
