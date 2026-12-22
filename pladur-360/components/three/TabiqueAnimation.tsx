"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, SkipBack, SkipForward, Volume2, VolumeX, Subtitles } from "lucide-react";
import { PartitionScene, ZERO, makeGeom, type PartitionValues } from "./PartitionScene";
import { SceneCanvas, clamp01, ease } from "./common";
import { TABIQUE_SCENES, TOTAL_DUR } from "@/animaciones/tabique";

const starts = TABIQUE_SCENES.reduce<number[]>((a, s, i) => { a.push(i === 0 ? 0 : a[i - 1] + TABIQUE_SCENES[i - 1].dur); return a; }, []);

export default function TabiqueAnimation({ onVisitedAll, sepMm, boardWmm, screwMm }: { onVisitedAll?: () => void; sepMm?: number | null; boardWmm?: number | null; screwMm?: number | null }) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [voice, setVoice] = useState(false);
  const [subs, setSubs] = useState(true);
  const visited = useRef(new Set<number>([0]));
  const notified = useRef(false);
  const watched = useRef(0); // segundos reales de reproducción (para no marcar la animación como vista saltando escenas)
  const lastSceneSpoken = useRef(-1);

  const g = useMemo(() => makeGeom({ sepMm, boardWmm, screwMm, capas: 1 }), [sepMm, boardWmm, screwMm]);
  const after = useMemo(() => {
    const out: PartitionValues[] = []; let cur = { ...ZERO };
    for (const s of TABIQUE_SCENES) { cur = { ...cur, ...s.to } as PartitionValues; out.push(cur); }
    return out;
  }, []);

  const idx = Math.min(TABIQUE_SCENES.length - 1, Math.max(0, starts.findLastIndex((s) => t >= s)));
  const scene = TABIQUE_SCENES[idx];
  const p = clamp01((t - starts[idx]) / scene.dur);
  const prev = idx === 0 ? ZERO : after[idx - 1];
  const values = useMemo(() => {
    const k = ease(p / 0.75);
    const v = { ...prev } as any;
    for (const key of Object.keys(after[idx]) as Array<keyof PartitionValues>) v[key] = prev[key] + (after[idx][key] - prev[key]) * k;
    return v as PartitionValues;
  }, [p, idx, prev, after]);

  // reloj
  useEffect(() => {
    if (!playing) return;
    let raf = 0, last = performance.now();
    const loop = (now: number) => {
      const dt = (now - last) / 1000; last = now;
      watched.current += dt;
      setT((x) => { const n = x + dt * speed; if (n >= TOTAL_DUR) { setPlaying(false); return TOTAL_DUR - 0.001; } return n; });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed]);

  // escenas visitadas → marca de «vista»
  useEffect(() => {
    visited.current.add(idx);
    if (!notified.current && visited.current.size === TABIQUE_SCENES.length && watched.current >= 30) { notified.current = true; onVisitedAll?.(); }
  }, [idx, p, onVisitedAll, playing]);

  // narración con la voz del navegador (opcional)
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (!voice || !playing) { window.speechSynthesis.cancel(); lastSceneSpoken.current = -1; return; }
    if (lastSceneSpoken.current !== idx) {
      lastSceneSpoken.current = idx;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(scene.narration);
      u.lang = "es-ES"; u.rate = Math.min(1.3, speed);
      window.speechSynthesis.speak(u);
    }
  }, [voice, playing, idx, scene.narration, speed]);
  useEffect(() => () => { if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel(); }, []);

  const go = useCallback((i: number) => { setT(starts[Math.max(0, Math.min(TABIQUE_SCENES.length - 1, i))] + 0.01); lastSceneSpoken.current = -1; setPlaying(true); }, []);

  return (
    <div className="rounded-xl border border-slate-300 bg-white overflow-hidden" data-testid="tabique-animation">
      <div className="relative">
        <SceneCanvas height={460}>
          <PartitionScene g={g} v={values} cam={scene.cam} camToken={idx} />
        </SceneCanvas>
        <div className="absolute left-3 top-3 rounded-md bg-[#182B3A]/90 px-3 py-1.5 text-white">
          <div className="text-[11px] tracking-widest text-[#F29B38] font-bold">ESCENA {scene.n} / {TABIQUE_SCENES.length}</div>
          <div className="text-sm font-bold" data-testid="anim-scene-title">{scene.title}</div>
        </div>
        {subs && (
          <div className="absolute inset-x-3 bottom-3 rounded-lg bg-black/70 px-4 py-2 text-[15px] leading-snug text-white" data-testid="anim-narration">{scene.narration}</div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2">
        <button aria-label="Escena anterior" className="btn-icon" onClick={() => go(idx - 1)}><SkipBack size={18} /></button>
        <button aria-label={playing ? "Pausar" : "Reproducir"} className="btn-icon bg-[#F29B38] text-[#182B3A]" onClick={() => { if (t >= TOTAL_DUR - 0.01) setT(0); setPlaying((x) => !x); }} data-testid="anim-play">
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <button aria-label="Escena siguiente" className="btn-icon" onClick={() => go(idx + 1)} data-testid="anim-next"><SkipForward size={18} /></button>
        <input aria-label="Línea de tiempo" type="range" min={0} max={TOTAL_DUR} step={0.1} value={t} onChange={(e) => { setT(Number(e.target.value)); lastSceneSpoken.current = -1; }} className="mx-2 min-w-[120px] flex-1 accent-[#F29B38]" />
        <span className="text-xs tabular-nums text-slate-600">{Math.floor(t / 60)}:{String(Math.floor(t % 60)).padStart(2, "0")} / {Math.floor(TOTAL_DUR / 60)}:{String(Math.round(TOTAL_DUR % 60)).padStart(2, "0")}</span>
        <select aria-label="Velocidad" className="rounded border border-slate-300 bg-white px-1 py-1 text-xs" value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
          {[0.75, 1, 1.25, 1.5, 2].map((s) => (<option key={s} value={s}>{s}×</option>))}
        </select>
        <button aria-label="Subtítulos" aria-pressed={subs} className={`btn-icon ${subs ? "bg-[#182B3A] text-white" : ""}`} onClick={() => setSubs((x) => !x)}><Subtitles size={18} /></button>
        <button aria-label="Narración con voz del navegador" aria-pressed={voice} title="Narración con la voz del navegador (español)" className={`btn-icon ${voice ? "bg-[#182B3A] text-white" : ""}`} onClick={() => setVoice((x) => !x)}>
          {voice ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
      </div>
      <div className="flex flex-wrap gap-1 border-t border-slate-200 px-3 py-2">
        {TABIQUE_SCENES.map((s, i) => (
          <button key={s.n} onClick={() => go(i)} className={`rounded-full px-2.5 py-1 text-xs font-semibold ${i === idx ? "bg-[#182B3A] text-white" : visited.current.has(i) ? "bg-[#F29B38]/30 text-[#182B3A]" : "bg-slate-100 text-slate-600"}`}>
            {s.n}. {s.title}
          </button>
        ))}
      </div>
      <p className="px-3 pb-3 text-xs text-slate-500">Geometría esquemática. Separaciones y anchos tomados de la ficha didáctica del laboratorio; no corresponden a ningún sistema comercial concreto. Puedes arrastrar para girar la cámara.</p>
    </div>
  );
}
