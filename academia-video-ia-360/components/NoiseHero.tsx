"use client";
import { useEffect, useRef } from "react";

// Portada: el ruido se convierte poco a poco en una imagen (cómo trabaja la IA).
const W = 192, H = 108;

function drawTarget(ctx: CanvasRenderingContext2D) {
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.62);
  sky.addColorStop(0, "#0a1630"); sky.addColorStop(0.55, "#1f6fd1"); sky.addColorStop(1, "#2de2e6");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // sol coral
  const sun = ctx.createRadialGradient(W * 0.68, H * 0.5, 2, W * 0.68, H * 0.5, 34);
  sun.addColorStop(0, "rgba(255,255,255,1)"); sun.addColorStop(0.18, "#ff3d5a"); sun.addColorStop(1, "rgba(255,61,90,0)");
  ctx.fillStyle = sun; ctx.fillRect(0, 0, W, H);
  // montañas
  const mount = (color: string, base: number, amp: number, seed: number) => {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 4) ctx.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin(x * 0.045 + seed) * Math.cos(x * 0.017 + seed * 2)) - amp * 0.35 * Math.sin(x * 0.11 + seed));
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  };
  mount("#0f3a5e", H * 0.62, 20, 1); mount("#0a1f3a", H * 0.7, 16, 4);
  // lago con reflejo
  const lake = ctx.createLinearGradient(0, H * 0.72, 0, H);
  lake.addColorStop(0, "#14456e"); lake.addColorStop(1, "#070c15");
  ctx.fillStyle = lake; ctx.fillRect(0, H * 0.72, W, H * 0.28);
  ctx.fillStyle = "rgba(255,61,90,.55)";
  for (let i = 0; i < 9; i++) ctx.fillRect(W * 0.68 - 18 + i * 1.5, H * 0.74 + i * 3, 36 - i * 3, 1.4);
  // silueta de pino
  ctx.fillStyle = "#050a12";
  for (const [px, s] of [[20, 1], [32, 1.4], [12, .8]] as const) {
    ctx.beginPath(); ctx.moveTo(px, H * 0.72 - 30 * s); ctx.lineTo(px - 8 * s, H * 0.72); ctx.lineTo(px + 8 * s, H * 0.72); ctx.fill();
  }
  // retícula de visor
  ctx.strokeStyle = "rgba(234,244,251,.55)"; ctx.lineWidth = 0.6;
  ctx.strokeRect(W * 0.33, H * 0.33, W * 0.34, H * 0.34);
}

export function NoiseHero({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const cv = ref.current!; const ctx = cv.getContext("2d")!;
    cv.width = W; cv.height = H;
    const off = document.createElement("canvas"); off.width = W; off.height = H;
    const octx = off.getContext("2d")!; drawTarget(octx);
    const target = octx.getImageData(0, 0, W, H).data;
    // umbral por píxel, suave en el espacio para que la imagen emerja por zonas
    const gw = 24, gh = 14; const grid = Array.from({ length: (gw + 1) * (gh + 1) }, () => Math.random());
    const th = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const gx = (x / W) * gw, gy = (y / H) * gh, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
      const g = (i: number, j: number) => grid[j * (gw + 1) + i];
      const v = g(x0, y0) * (1 - fx) * (1 - fy) + g(x0 + 1, y0) * fx * (1 - fy) + g(x0, y0 + 1) * (1 - fx) * fy + g(x0 + 1, y0 + 1) * fx * fy;
      th[y * W + x] = v * 0.7 + Math.random() * 0.3;
    }
    const img = ctx.createImageData(W, H);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = (p: number) => {
      const d = img.data;
      for (let i = 0; i < W * H; i++) {
        const a = Math.min(1, Math.max(0, p * 1.45 - th[i] * 0.45));
        const n = Math.random() * 255;
        const k = i * 4;
        const w = (1 - a) * (1 - a); // el ruido se apaga más rápido que la imagen aparece
        d[k] = target[k] * a + n * 0.8 * w;
        d[k + 1] = target[k + 1] * a + n * w;
        d[k + 2] = target[k + 2] * a + n * w;
        d[k + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    };
    if (reduce) { frame(1); if (label.current) label.current.textContent = "100 %"; return; }
    let raf = 0, last = 0, visible = true, t0 = performance.now();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.05 });
    io.observe(cv);
    const CYCLE = 11000;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden || now - last < 42) return;
      last = now;
      const t = (now - t0) % CYCLE;
      let p: number;
      if (t < 6500) p = t / 6500; else if (t < 9300) p = 1; else p = 1 - (t - 9300) / 1700;
      p = Math.min(1, Math.max(0, p)); p = p * p * (3 - 2 * p);
      frame(p);
      if (label.current) label.current.textContent = `${Math.round(p * 100)} %`;
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);
  return (
    <div className={`vf relative aspect-video w-full overflow-hidden bg-black ${className}`} style={{ border: "1px solid var(--color-line)" }}>
      <canvas ref={ref} className="h-full w-full" style={{ imageRendering: "auto" }} role="img" aria-label="Animación: el ruido se convierte poco a poco en una imagen de un lago al amanecer" />
      <div className="pointer-events-none absolute left-3 top-3 font-display text-xs tracking-widest text-ink"><span className="rec">REC</span></div>
      <div className="pointer-events-none absolute right-3 top-3 font-display text-xs tracking-widest text-cyan">DENOISE <span ref={label}>0 %</span></div>
      <div className="pointer-events-none absolute bottom-3 left-3 font-display text-[11px] tracking-widest text-ink2">RUIDO → IMAGEN</div>
    </div>
  );
}
