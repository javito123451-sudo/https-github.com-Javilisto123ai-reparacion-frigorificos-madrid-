"use client";
import { useEffect, useRef, useState } from "react";

/** Acerca suavemente cada valor numérico hacia su objetivo (para que las acciones del simulador se animen). */
export function useTween<T extends Record<string, number>>(target: T, unitsPerSecond = 1.4): T {
  const [v, setV] = useState<T>(target);
  const tgt = useRef(target); tgt.current = target;
  const cur = useRef(target);
  useEffect(() => {
    let raf = 0, last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const next: any = { ...cur.current }; let changed = false;
      for (const k of Object.keys(tgt.current)) {
        const d = tgt.current[k] - next[k];
        if (Math.abs(d) > 1e-4) { const step = unitsPerSecond * dt; next[k] = Math.abs(d) <= step ? tgt.current[k] : next[k] + Math.sign(d) * step; changed = true; }
      }
      if (changed) { cur.current = next; setV(next); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [unitsPerSecond]);
  return v;
}
