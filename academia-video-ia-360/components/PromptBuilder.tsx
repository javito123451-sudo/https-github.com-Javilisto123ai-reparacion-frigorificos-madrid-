"use client";
import { useEffect, useState } from "react";
import { BUILDER_OPTIONS, ELEMENTS, buildPrompt, isBuilderComplete, missingFromBuilder, type BuilderChoice, type BuilderKey } from "@/lib/elements";
import { call } from "@/lib/client";
import { SceneSketch } from "./SceneSketch";

const FIELDS: { key: BuilderKey; label: string; element: string }[] = [
  { key: "sujeto", label: "Sujeto", element: "Sujeto" },
  { key: "accion", label: "Acción", element: "Acción" },
  { key: "escenario", label: "Escenario", element: "Escenario" },
  { key: "luz", label: "Luz", element: "Luz" },
  { key: "plano", label: "Plano", element: "Cámara" },
  { key: "movimiento", label: "Movimiento de cámara", element: "Cámara" },
  { key: "estilo", label: "Estilo", element: "Estilo" },
  { key: "sonido", label: "Sonido", element: "Sonido" },
];

export function PromptBuilder({ done }: { done: boolean }) {
  const [c, setC] = useState<BuilderChoice>({});
  const [copied, setCopied] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [registered, setRegistered] = useState(done);
  const [busy, setBusy] = useState(false);

  useEffect(() => { call("/api/lab/save?kind=builder_draft", "GET").then((r) => { if (r.ok && r.data.data) setC(r.data.data); }); }, []);
  const set = (k: BuilderKey, v: string) => {
    const next = { ...c, [k]: v || undefined };
    setC(next); setMsg(null);
    call("/api/lab/save", "POST", { kind: "builder_draft", data: next });
  };
  const prompt = buildPrompt(c);
  const missing = missingFromBuilder(c);
  const complete = isBuilderComplete(c);

  async function copy() {
    try { await navigator.clipboard.writeText(prompt); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    catch { setMsg({ ok: false, text: "No se pudo copiar automáticamente. Selecciona el texto y cópialo con Ctrl+C." }); }
  }
  async function register() {
    setBusy(true);
    const r = await call("/api/lab/builder", "POST", { choices: c });
    setBusy(false);
    if (r.ok) { setRegistered(true); setMsg({ ok: true, text: "¡Reto del laboratorio conseguido! Tu prompt completo tiene los siete elementos." }); }
    else setMsg({ ok: false, text: r.data.error ?? "No se pudo registrar" });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
      <div className="panel p-4 sm:p-5">
        <h3 className="mb-1 text-lg font-semibold text-cyan">1 · Elige cada pieza</h3>
        <p className="mb-4 text-sm text-ink2">La escena de la derecha cambia al momento con cada elección.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {FIELDS.map((f) => (
            <div key={f.key}>
              <label className="lbl" htmlFor={`b-${f.key}`}>{f.label}</label>
              <select id={`b-${f.key}`} className="field" value={c[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)}>
                <option value="">— elige —</option>
                {BUILDER_OPTIONS[f.key].map((o) => <option key={o.v} value={o.v}>{o.t}</option>)}
              </select>
            </div>
          ))}
        </div>
        <button className="btn btn-sm mt-4" onClick={() => { setC({}); call("/api/lab/save", "POST", { kind: "builder_draft", data: {} }); setMsg(null); }}>Vaciar</button>
      </div>

      <div className="space-y-4">
        <SceneSketch {...c} id="builder" />
        <p className="flex items-start gap-2 border border-coral/40 bg-coral/10 px-3 py-2 text-sm text-ink" role="note">
          <span className="chip chip-coral shrink-0">Aviso</span>
          La escena es un boceto dibujado para que veas el efecto de cada decisión. No es un vídeo generado con IA.
        </p>
        <div className="panel p-4 sm:p-5">
          <h3 className="mb-2 text-lg font-semibold text-cyan">2 · Tu prompt</h3>
          <div aria-live="polite" className="min-h-[5.5rem] border border-line bg-[#08111e] p-3 text-[0.98rem] leading-relaxed" data-testid="builder-prompt">
            {prompt || <span className="text-ink2">Elige piezas a la izquierda y aquí aparecerá el prompt.</span>}
          </div>
          <div className="mt-3 flex flex-wrap gap-2" aria-label="Elementos del prompt">
            {ELEMENTS.map((e) => {
              const have = e.id === "camara" ? !!(c.plano && c.movimiento) : !!c[e.id as BuilderKey];
              return <span key={e.id} className={`chip ${have ? "chip-ok" : "chip-coral"}`}>{have ? "✓" : "Falta"} {e.label}</span>;
            })}
          </div>
          {missing.length > 0 && <p className="mt-2 text-sm text-ink2" data-testid="builder-missing">Te falta elegir: {missing.join(", ")}.</p>}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button className="btn btn-primary" onClick={copy} disabled={!prompt}>{copied ? "¡Copiado!" : "Copiar prompt"}</button>
            <button className="btn" onClick={register} disabled={!complete || busy || registered}>{registered ? "Reto conseguido ✓" : busy ? "Registrando…" : "Registrar reto del laboratorio"}</button>
          </div>
          {msg && <p role="status" className={`mt-3 text-sm ${msg.ok ? "text-ok" : "text-coral"}`}>{msg.text}</p>}
          {registered && !msg && <p className="mt-3 text-sm text-ok">Ya has conseguido el reto del laboratorio (cuenta para el certificado).</p>}
        </div>
      </div>
    </div>
  );
}
