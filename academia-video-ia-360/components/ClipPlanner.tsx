"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { call } from "@/lib/client";
import { countActions } from "@/lib/reviewer";

interface Clip { text: string; place: string; light: string; intentional: boolean }
interface Sheet { name: string; look: string; clothes: string; traits: string }
const emptyClip = (): Clip => ({ text: "", place: "", light: "", intentional: false });
const DEFAULT: { sheet: Sheet; clips: Clip[] } = {
  sheet: { name: "", look: "", clothes: "", traits: "" },
  clips: [
    { text: "camina despacio hacia la cámara. Plano medio, travelling lento", place: "un prado con niebla", light: "luz dorada de amanecer", intentional: false },
    { text: "se detiene y mira una flor. Primer plano, cámara fija", place: "un prado con niebla", light: "luz dorada de amanecer", intentional: false },
  ],
};

export function ClipPlanner() {
  const [sheet, setSheet] = useState<Sheet>(DEFAULT.sheet);
  const [clips, setClips] = useState<Clip[]>(DEFAULT.clips);
  const [saved, setSaved] = useState("");
  const loaded = useRef(false);

  useEffect(() => {
    call("/api/lab/save?kind=planner", "GET").then((r) => { if (r.ok && r.data.data) { setSheet(r.data.data.sheet); setClips(r.data.data.clips); } loaded.current = true; });
  }, []);
  useEffect(() => {
    if (!loaded.current) return;
    const t = setTimeout(async () => { const r = await call("/api/lab/save", "POST", { kind: "planner", data: { sheet, clips } }); setSaved(r.ok ? "Guardado" : "No se pudo guardar"); }, 800);
    return () => clearTimeout(t);
  }, [sheet, clips]);

  const charText = [sheet.name, sheet.look, sheet.clothes, sheet.traits].map((s) => s.trim()).filter(Boolean).join(", ");
  const prompts = useMemo(() => clips.map((c) => [charText, c.text.trim()].filter(Boolean).join(" ") + (c.place.trim() ? `. Escenario: ${c.place.trim()}` : "") + (c.light.trim() ? `. Luz: ${c.light.trim()}` : "") + "."), [clips, charText]);
  const warnings = useMemo(() => clips.map((c, i) => {
    const w: string[] = [];
    if (countActions(c.text) >= 2) w.push("Este clip parece tener más de una acción principal. Divídelo en dos clips.");
    const p = clips[i - 1];
    if (p && !c.intentional) {
      if (p.place.trim() && c.place.trim() && p.place.trim().toLowerCase() !== c.place.trim().toLowerCase()) w.push("Cambia el lugar respecto al clip anterior. Si es a propósito, marca «cambio intencionado».");
      if (p.light.trim() && c.light.trim() && p.light.trim().toLowerCase() !== c.light.trim().toLowerCase()) w.push("Cambia la luz respecto al clip anterior. Si es a propósito, marca «cambio intencionado».");
    }
    if (!c.text.trim()) w.push("Escribe qué ocurre en este clip.");
    return w;
  }), [clips]);

  const upd = (i: number, k: keyof Clip, v: string | boolean) => setClips(clips.map((c, j) => (j === i ? { ...c, [k]: v } : c)));
  const copy = (t: string) => navigator.clipboard?.writeText(t).catch(() => {});

  return (
    <div className="space-y-6">
      <div className="panel p-4 sm:p-5">
        <h3 className="text-lg font-semibold text-cyan">Ficha del personaje</h3>
        <p className="mb-3 text-sm text-ink2">Se añade sola al principio de todos los prompts, para que el personaje se parezca en cada clip. Usa un personaje inventado.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {([["name", "Quién es", "Un zorro de peluche"], ["look", "Aspecto", "pelaje naranja, cola con punta blanca"], ["clothes", "Ropa o detalles", "bufanda roja de lana"], ["traits", "Rasgos y gestos", "ojos grandes y curiosos"]] as const).map(([k, l, ph]) => (
            <div key={k}><label className="lbl" htmlFor={`cp-${k}`}>{l}</label><input id={`cp-${k}`} className="field" value={sheet[k]} placeholder={ph} maxLength={160} onChange={(e) => setSheet({ ...sheet, [k]: e.target.value })} /></div>
          ))}
        </div>
      </div>

      <ol className="space-y-4">
        {clips.map((c, i) => (
          <li key={i} className="panel p-4 sm:p-5" data-testid="clip">
            <div className="mb-3 flex items-center justify-between"><h3 className="text-lg font-semibold">Clip {i + 1}</h3>
              {clips.length > 1 && <button className="btn btn-sm" onClick={() => setClips(clips.filter((_, j) => j !== i))} aria-label={`Quitar clip ${i + 1}`}>Quitar</button>}</div>
            <label className="lbl" htmlFor={`cl-t-${i}`}>Qué ocurre (una acción principal)</label>
            <textarea id={`cl-t-${i}`} className="field" rows={2} maxLength={500} value={c.text} onChange={(e) => upd(i, "text", e.target.value)} />
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div><label className="lbl" htmlFor={`cl-p-${i}`}>Lugar</label><input id={`cl-p-${i}`} className="field" value={c.place} maxLength={120} onChange={(e) => upd(i, "place", e.target.value)} /></div>
              <div><label className="lbl" htmlFor={`cl-l-${i}`}>Luz</label><input id={`cl-l-${i}`} className="field" value={c.light} maxLength={120} onChange={(e) => upd(i, "light", e.target.value)} /></div>
            </div>
            {i > 0 && <label className="mt-3 flex items-center gap-2 text-sm text-ink2"><input type="checkbox" checked={c.intentional} onChange={(e) => upd(i, "intentional", e.target.checked)} /> Cambio de lugar o de luz intencionado</label>}
            {warnings[i].map((w) => <p key={w} role="alert" className="mt-3 border-l-2 border-coral bg-coral/10 px-3 py-2 text-sm" data-testid="clip-warning">⚠ {w}</p>)}
            <div className="mt-3 border border-line bg-[#08111e] p-3 text-sm" data-testid="clip-prompt">{prompts[i]}</div>
            <button className="btn btn-sm mt-2" onClick={() => copy(prompts[i])}>Copiar prompt del clip {i + 1}</button>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn" onClick={() => setClips([...clips, { ...emptyClip(), place: clips.at(-1)?.place ?? "", light: clips.at(-1)?.light ?? "" }])} disabled={clips.length >= 12}>+ Añadir clip</button>
        <button className="btn btn-primary" onClick={() => copy(prompts.map((p, i) => `Clip ${i + 1}: ${p}`).join("\n\n"))}>Copiar todos</button>
        <span className="text-sm text-ink2" aria-live="polite">{saved}</span>
      </div>
      <p className="text-sm text-ink2">Los avisos se basan en palabras clave: son una ayuda para revisar la continuidad, no un veredicto.</p>
    </div>
  );
}
