"use client";
import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { Icon } from "@/components/Icon";
import { finishClassAction, startClassAction, heartbeatAction } from "@/app/actions/learning";

interface Slide { id: string; title: string; bullets: string[]; visual: string | null; narration: string; seconds: number }

/**
 * Clase interactiva: presentación con ilustraciones animadas y narración en español (voz del navegador, Web Speech API).
 * Si el profesor sube un vídeo, se muestra el vídeo y esta presentación queda como material de apoyo.
 */
export function ClassPlayer({ lessonId, slides, videoSrc, alreadyViewed, preview }: { lessonId: number; slides: Slide[]; videoSrc?: string | null; alreadyViewed: boolean; preview: boolean }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [visited, setVisited] = useState<Set<number>>(new Set([0]));
  const [viewed, setViewed] = useState(alreadyViewed);
  const [msg, setMsg] = useState<string>("");
  const [speechOK, setSpeechOK] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const s = slides[i];

  useEffect(() => { startClassAction(lessonId).catch(() => {}); }, [lessonId]);
  useEffect(() => { // latido de tiempo de estudio cada 30 s con la pestaña visible
    const t = setInterval(() => { if (document.visibilityState === "visible") heartbeatAction(lessonId, 30).catch(() => {}); }, 30000);
    return () => clearInterval(t);
  }, [lessonId]);
  useEffect(() => { setSpeechOK(typeof window !== "undefined" && "speechSynthesis" in window); }, []);

  const stop = useCallback(() => { if (timer.current) clearTimeout(timer.current); if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel(); }, []);
  const go = useCallback((n: number) => { const k = Math.max(0, Math.min(slides.length - 1, n)); setI(k); setVisited((v) => new Set(v).add(k)); }, [slides.length]);

  const finish = useCallback(async (all: Set<number>) => {
    if (viewed) return;
    const r = await finishClassAction(lessonId, [...all]);
    setMsg(r.message); if (r.ok) setViewed(true);
  }, [lessonId, viewed]);

  // Narración / avance automático
  useEffect(() => {
    if (!playing) return;
    const next = () => { if (i < slides.length - 1) go(i + 1); else { setPlaying(false); finish(new Set([...visited, i])); } };
    if (speechOK) {
      const u = new SpeechSynthesisUtterance(s.narration);
      const v = window.speechSynthesis.getVoices().find((x) => x.lang.toLowerCase().startsWith("es")); if (v) u.voice = v;
      u.lang = v?.lang ?? "es-ES"; u.rate = rate; u.onend = next; u.onerror = () => { timer.current = setTimeout(next, (s.seconds * 1000) / rate); };
      window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
    } else timer.current = setTimeout(next, (s.seconds * 1000) / rate);
    return stop;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, i, rate]);
  useEffect(() => stop, [stop]);

  const isLast = i === slides.length - 1;
  const progress = useMemo(() => Math.round(((visited.size) / slides.length) * 100), [visited, slides.length]);

  if (videoSrc) {
    return (
      <div>
        <video controls className="w-full rounded-xl bg-black" src={videoSrc} onEnded={() => finishClassAction(lessonId, slides.map((_, k) => k)).then((r) => { setMsg(r.message); if (r.ok) setViewed(true); })} />
        {msg && <p role="status" className="mt-2 text-sm text-navy">{msg}</p>}
      </div>
    );
  }
  return (
    <div className="overflow-hidden rounded-2xl border border-navy/15 bg-white" aria-label="Clase interactiva">
      <div className="grid lg:grid-cols-5">
        <div className="relative bg-navy-50 lg:col-span-3">
          {s.visual ? /* eslint-disable-next-line @next/next/no-img-element */ <img key={s.visual + i} src={`/illustrations/${s.visual}.svg`} alt={`Ilustración: ${s.title}`} className="aspect-video w-full object-contain" /> :
            <div className="flex aspect-video items-center justify-center bg-navy p-8"><ul className="space-y-3 text-lg font-semibold text-white">{s.bullets.map((b, k) => <li key={k} className="flex gap-3"><span className="text-gold">{k + 1}.</span>{b}</li>)}</ul></div>}
          <div className="absolute left-3 top-3 rounded-full bg-navy/80 px-3 py-1 text-xs font-semibold text-white">{i + 1} / {slides.length}</div>
        </div>
        <div className="flex flex-col p-5 lg:col-span-2">
          <h3 className="text-lg font-extrabold text-navy">{s.title}</h3>
          {s.visual && <ul className="mt-3 space-y-1.5 text-sm">{s.bullets.map((b, k) => <li key={k} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />{b}</li>)}</ul>}
          <details className="mt-3 text-sm" open={!speechOK}><summary className="cursor-pointer font-semibold text-navy">Transcripción de la narración</summary><p className="mt-2 max-h-48 overflow-y-auto leading-6 text-slate">{s.narration}</p></details>
        </div>
      </div>
      <div className="border-t border-navy/10 bg-navy-50 p-3">
        <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-navy-100"><div className="h-full bg-gold transition-all" style={{ width: `${progress}%` }} /></div>
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn-ghost !px-3" onClick={() => { stop(); setPlaying(false); go(i - 1); }} disabled={i === 0} aria-label="Diapositiva anterior"><Icon name="arrow" className="rotate-180" size={16} /></button>
          <button className="btn-primary" onClick={() => { if (playing) { stop(); setPlaying(false); } else setPlaying(true); }} aria-label={playing ? "Pausar narración" : "Reproducir narración"}><Icon name={playing ? "pause" : "play"} size={16} />{playing ? "Pausar" : "Reproducir clase"}</button>
          <button className="btn-ghost !px-3" onClick={() => { stop(); setPlaying(false); go(i + 1); }} disabled={isLast} aria-label="Diapositiva siguiente"><Icon name="arrow" size={16} /></button>
          <label className="ml-auto flex items-center gap-2 text-xs text-slate">Velocidad
            <select className="input !w-auto !py-1" value={rate} onChange={(e) => setRate(Number(e.target.value))}>{[0.8, 1, 1.15, 1.3].map((r) => <option key={r} value={r}>{r}×</option>)}</select></label>
          {isLast && !viewed && !preview && <button className="btn-gold" onClick={() => finish(visited)}>Marcar clase como vista</button>}
          {viewed && <span className="chip !bg-green-100 !text-ok"><Icon name="check" size={14} className="mr-1" />Clase vista</span>}
          {preview && <span className="chip">Vista previa</span>}
        </div>
        {!speechOK && <p className="mt-2 text-xs text-slate">Tu navegador no ofrece voz sintetizada: lee la transcripción de cada diapositiva.</p>}
        {msg && <p role="status" className="mt-2 text-sm font-medium text-navy">{msg}</p>}
      </div>
    </div>
  );
}
