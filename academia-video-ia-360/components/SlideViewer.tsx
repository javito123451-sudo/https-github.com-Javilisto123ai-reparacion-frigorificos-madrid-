"use client";
import { useEffect, useState } from "react";

type Slide = { kind: string; title: string; subtitle?: string; bullets?: string[]; items?: string[]; formula?: string[]; left?: any; right?: any; notes?: string };

export function SlideViewer({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const s = slides[i];
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "ArrowRight") setI((x) => Math.min(slides.length - 1, x + 1)); if (e.key === "ArrowLeft") setI((x) => Math.max(0, x - 1)); };
    const el = document.getElementById("slide-root");
    el?.addEventListener("keydown", k); return () => el?.removeEventListener("keydown", k);
  }, [slides.length]);
  return (
    <div id="slide-root" tabIndex={0} aria-label="Presentación de la lección" className="outline-none">
      <div className="vf panel relative aspect-video w-full overflow-hidden p-4 sm:p-8" key={i}>
        <div className="anim-pop flex h-full flex-col">
          {s.kind === "cover" ? (
            <div className="my-auto"><p className="font-display text-xs tracking-widest text-cyan sm:text-sm">ACADEMIA VÍDEO IA 360</p><h3 className="mt-2 text-2xl font-bold sm:text-5xl">{s.title}</h3><p className="mt-2 text-sm text-ink2 sm:text-xl">{s.subtitle}</p></div>
          ) : (
            <>
              <h3 className="mb-3 text-lg font-bold sm:mb-5 sm:text-3xl">{s.title}<span className="mt-1 block h-[3px] w-12 bg-cyan" /></h3>
              {s.kind === "compare" && (
                <div className="grid flex-1 gap-3 sm:grid-cols-2">
                  {[s.left, s.right].map((d, k) => <div key={k} className="panel2 flex flex-col p-3 sm:p-4"><p className={`font-display text-xs tracking-widest ${k ? "text-cyan" : "text-coral"}`}>{d.head.toUpperCase()}</p><p className="my-2 flex-1 text-sm sm:text-lg">{d.text}</p><p className="font-display text-xs text-ink2 sm:text-sm">{d.foot}</p></div>)}
                </div>
              )}
              {s.kind === "seven" && <div className="grid flex-1 grid-cols-4 gap-2 sm:gap-3">{s.items!.map((it, k) => <div key={it} className="panel2 flex flex-col justify-between p-2 sm:p-4"><span className="font-display text-sm text-cyan sm:text-2xl">{String(k + 1).padStart(2, "0")}</span><span className="font-display text-xs font-bold sm:text-xl">{it}</span></div>)}</div>}
              {s.kind === "formula" && <div className="space-y-2">{s.formula!.map((f) => <p key={f} className="panel2 p-3 font-display text-sm text-cyan sm:text-xl">{f}</p>)}</div>}
              {s.bullets && <ul className="mt-2 space-y-2 text-sm sm:text-xl">{s.bullets.map((b) => <li key={b} className="border-l-2 border-line pl-3">{b}</li>)}</ul>}
            </>
          )}
        </div>
        <span className="absolute bottom-2 right-3 font-display text-[11px] text-ink2">{i + 1} / {slides.length}</span>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <button className="btn btn-sm" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0}>← Anterior</button>
        <input type="range" min={0} max={slides.length - 1} value={i} onChange={(e) => setI(Number(e.target.value))} aria-label="Diapositiva" className="mx-2 flex-1 accent-[#2de2e6]" />
        <button className="btn btn-sm" onClick={() => setI(Math.min(slides.length - 1, i + 1))} disabled={i === slides.length - 1}>Siguiente →</button>
      </div>
      {s.notes && <p className="mt-3 text-sm text-ink2"><b className="text-ink">Nota del profesor:</b> {s.notes}</p>}
    </div>
  );
}
