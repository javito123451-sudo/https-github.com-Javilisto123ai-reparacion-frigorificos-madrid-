import { useEffect, useRef } from 'react';
import { midiName, scaleMask, ScaleName } from '@vocalwar/dsp';

export interface PitchData { hop: number; sampleRate: number; inputMidi: Float32Array; targetMidi: Float32Array; outputMidi: Float32Array }

/** Visor tipo "piano roll": pitch cantado (magenta) vs. pitch corregido (cian) sobre las notas de la escala. */
export function PitchView({ data, keyRoot, scale, duration, getPosition, onSeek }: {
  data: PitchData | null; keyRoot: number; scale: ScaleName; duration: number;
  getPosition: () => number; onSeek: (sec: number) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const raf = useRef(0);

  useEffect(() => {
    const cv = ref.current!;
    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = cv.clientWidth, h = cv.clientHeight;
      if (cv.width !== w * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
      const g = cv.getContext('2d')!;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      const n = data ? data.inputMidi.length : 0;
      let lo = 48, hi = 72;
      if (data) {
        let mn = Infinity, mx = -Infinity;
        for (let i = 0; i < n; i++) { const v = data.inputMidi[i]; if (!Number.isNaN(v)) { mn = Math.min(mn, v, data.outputMidi[i]); mx = Math.max(mx, v, data.outputMidi[i]); } }
        if (mn < Infinity) { lo = Math.floor(mn) - 2; hi = Math.ceil(mx) + 2; if (hi - lo < 12) { const c = (hi + lo) / 2; lo = Math.floor(c - 6); hi = Math.ceil(c + 6); } }
      }
      const y = (m: number) => h - ((m - lo) / (hi - lo)) * h;
      const mask = scaleMask(keyRoot, scale);
      const laneH = h / (hi - lo);
      g.font = '10px system-ui'; g.textBaseline = 'middle';
      for (let m = Math.ceil(lo); m <= hi; m++) {
        const inScale = mask[((m % 12) + 12) % 12];
        g.fillStyle = inScale ? 'rgba(139,92,246,0.16)' : 'rgba(255,255,255,0.02)';
        g.fillRect(0, y(m + 0.5), w, laneH);
        if (inScale) { g.fillStyle = 'rgba(200,180,255,0.55)'; g.fillText(midiName(m), 4, y(m)); }
      }
      if (data && duration > 0) {
        const hopSec = data.hop / data.sampleRate;
        const x = (i: number) => ((i * hopSec) / duration) * w;
        // notas objetivo
        g.fillStyle = 'rgba(0,255,200,0.22)';
        for (let i = 0; i < n; i++) if (!Number.isNaN(data.targetMidi[i])) g.fillRect(x(i), y(data.targetMidi[i] + 0.5) + 1, Math.max(1, x(1) - x(0) + 0.5), laneH - 2);
        const line = (arr: Float32Array, color: string, width: number, glow: number) => {
          g.strokeStyle = color; g.lineWidth = width; g.shadowColor = color; g.shadowBlur = glow; g.beginPath();
          let pen = false;
          for (let i = 0; i < n; i++) {
            const v = arr[i];
            if (Number.isNaN(v)) { pen = false; continue; }
            if (!pen) { g.moveTo(x(i), y(v)); pen = true; } else g.lineTo(x(i), y(v));
          }
          g.stroke(); g.shadowBlur = 0;
        };
        line(data.inputMidi, '#ff3df2', 1.5, 6);
        line(data.outputMidi, '#00f0ff', 2.5, 10);
      }
      if (duration > 0) {
        const px = (getPosition() / duration) * w;
        g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(px - 0.5, 0, 1.5, h);
      }
      raf.current = requestAnimationFrame(draw);
    };
    raf.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf.current);
  }, [data, keyRoot, scale, duration, getPosition]);

  return (
    <canvas ref={ref} className="pitchview" data-testid="pitchview"
      onPointerDown={(e) => { const r = e.currentTarget.getBoundingClientRect(); onSeek(((e.clientX - r.left) / r.width) * duration); }} />
  );
}
