// Boceto animado de una escena. NO es un vídeo generado con IA: es un dibujo vectorial que cambia con cada elección.
import type { BuilderChoice } from "@/lib/elements";

type Palette = { top: string; bottom: string; far: string; mid: string; ground: string; overlay: string; overlayOp: number; sun: { x: number; y: number; c: string } | null; silhouette: boolean; neon: boolean; star: boolean };

const LIGHTS: Record<string, Palette> = {
  amanecer: { top: "#f5b86b", bottom: "#ffe9c0", far: "#d89a6a", mid: "#b9794c", ground: "#9a6a44", overlay: "#ffcf8a", overlayOp: .12, sun: { x: 80, y: 112, c: "#fff3c4" }, silhouette: false, neon: false, star: false },
  mediodia: { top: "#4a9cf0", bottom: "#d4ecff", far: "#7fb08a", mid: "#5c9a6a", ground: "#c9b27a", overlay: "#ffffff", overlayOp: .04, sun: { x: 160, y: 22, c: "#ffffff" }, silhouette: false, neon: false, star: false },
  atardecer: { top: "#5b2a6e", bottom: "#ff7a45", far: "#7a3a5a", mid: "#5a2b4a", ground: "#7c4a3a", overlay: "#ff7a45", overlayOp: .16, sun: { x: 250, y: 108, c: "#ffd08a" }, silhouette: false, neon: false, star: false },
  noche: { top: "#070b22", bottom: "#1b1a4a", far: "#141a3a", mid: "#101530", ground: "#0b1024", overlay: "#18105a", overlayOp: .28, sun: null, silhouette: false, neon: true, star: true },
  contraluz: { top: "#ff9a4a", bottom: "#ffe08a", far: "#8a5a3a", mid: "#6a4430", ground: "#5a3a28", overlay: "#ffb050", overlayOp: .12, sun: { x: 160, y: 96, c: "#fffbe0" }, silhouette: true, neon: false, star: false },
  none: { top: "#243a55", bottom: "#3a5575", far: "#2f4560", mid: "#283c55", ground: "#22344a", overlay: "#000000", overlayOp: 0, sun: null, silhouette: false, neon: false, star: false },
};

function Background({ e, p, id }: { e?: string; p: Palette; id: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.top} /><stop offset="1" stopColor={p.bottom} /></linearGradient>
        <radialGradient id={`sun-${id}`}><stop offset="0" stopColor={p.sun?.c ?? "#fff"} stopOpacity="1" /><stop offset="1" stopColor={p.sun?.c ?? "#fff"} stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="320" height="180" fill={`url(#sky-${id})`} />
      {p.star && Array.from({ length: 24 }, (_, i) => <circle key={i} cx={(i * 53) % 320} cy={(i * 29) % 90} r={i % 3 ? .7 : 1.2} fill="#fff" opacity=".8" />)}
      {p.sun && <circle cx={p.sun.x} cy={p.sun.y} r="46" fill={`url(#sun-${id})`} />}
      {p.sun && <circle cx={p.sun.x} cy={p.sun.y} r="13" fill={p.sun.c} />}
      {e === "playa" && <g><rect y="104" width="320" height="30" fill={p.far} opacity=".85" /><path d="M0 128 q40 -8 80 0 t80 0 t80 0 t80 0 V140 H0Z" fill="#fff" opacity=".35" /><rect y="134" width="320" height="46" fill={p.ground} /></g>}
      {e === "bosque" && <g>{Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${i * 25 + 5} 130 l12 -${50 + (i % 4) * 14} l12 ${50 + (i % 4) * 14}z`} fill={i % 2 ? p.far : p.mid} />)}<rect y="130" width="320" height="50" fill={p.ground} /><rect y="96" width="320" height="40" fill="#fff" opacity=".12" /></g>}
      {e === "ciudad" && <g>{Array.from({ length: 9 }, (_, i) => <g key={i}><rect x={i * 36 - 4} y={50 + (i * 17) % 40} width="32" height={90} fill={i % 2 ? p.far : p.mid} />{Array.from({ length: 6 }, (_, j) => <rect key={j} x={i * 36 + 2 + (j % 2) * 14} y={62 + (i * 17) % 40 + Math.floor(j / 2) * 16} width="8" height="8" fill={p.neon ? (j % 2 ? "#ff4fd8" : "#35d0ff") : "#ffe9a8"} opacity={p.neon ? .9 : .35} />)}</g>)}<rect y="136" width="320" height="44" fill={p.ground} />{p.neon && <><rect y="140" width="320" height="3" fill="#ff4fd8" opacity=".5" /><rect y="150" width="320" height="2" fill="#35d0ff" opacity=".5" /></>}</g>}
      {e === "desierto" && <g><path d="M0 120 Q80 80 170 118 T320 100 V180 H0Z" fill={p.far} /><path d="M0 142 Q100 110 210 140 T320 130 V180 H0Z" fill={p.ground} /></g>}
      {e === "espacio" && <g><rect width="320" height="180" fill="#05070f" opacity={p.star ? 0 : .55} /><circle cx="250" cy="60" r="34" fill="#2f6bc0" /><path d="M222 60 q28 -14 56 0" stroke="#7fc0ff" strokeWidth="3" fill="none" /><rect y="140" width="320" height="40" fill="#1d2a3a" /><rect x="0" y="136" width="320" height="6" fill="#2de2e6" opacity=".6" /></g>}
      {!e && <g stroke="#2b4260" strokeWidth=".6">{Array.from({ length: 9 }, (_, i) => <line key={i} x1={i * 40} y1="0" x2={i * 40} y2="180" />)}{Array.from({ length: 5 }, (_, i) => <line key={i} y1={i * 40} x1="0" y2={i * 40} x2="320" />)}<text x="160" y="96" textAnchor="middle" fill="#9db1c5" fontSize="12" stroke="none" fontFamily="Chakra Petch">Elige un escenario</text></g>}
    </g>
  );
}

function Subject({ kind, sil }: { kind: string; sil: boolean }) {
  const c = (n: string) => (sil ? "#150d08" : n);
  switch (kind) {
    case "gato": return (<g><path d="M-22 -20 q-18 -6 -14 -26" stroke={c("#f08a2c")} strokeWidth="6" fill="none" strokeLinecap="round" /><ellipse cx="0" cy="-20" rx="24" ry="17" fill={c("#f08a2c")} /><circle cx="14" cy="-42" r="13" fill={c("#f08a2c")} /><path d="M5 -52 l3 -13 l7 8z M17 -52 l7 -11 l3 13z" fill={c("#f08a2c")} /><rect x="6" y="-34" width="16" height="4" fill={c("#1f6fd1")} /><circle cx="10" cy="-44" r="1.8" fill={c("#111")} /><circle cx="19" cy="-44" r="1.8" fill={c("#111")} /><rect x="-14" y="-6" width="6" height="8" fill={c("#d9741a")} /><rect x="8" y="-6" width="6" height="8" fill={c("#d9741a")} /></g>);
    case "robot": return (<g><line x1="0" y1="-66" x2="0" y2="-58" stroke={c("#9db1c5")} strokeWidth="2" /><circle cx="0" cy="-68" r="3" fill={c("#ff3d5a")} /><rect x="-14" y="-58" width="28" height="22" fill={c("#b08d4a")} /><rect x="-9" y="-52" width="6" height="6" fill={c("#2de2e6")} /><rect x="3" y="-52" width="6" height="6" fill={c("#2de2e6")} /><rect x="-18" y="-34" width="36" height="28" fill={c("#8f7038")} /><rect x="-26" y="-32" width="7" height="20" fill={c("#b08d4a")} /><rect x="19" y="-32" width="7" height="20" fill={c("#b08d4a")} /><rect x="-12" y="-6" width="8" height="8" fill={c("#5a4a2a")} /><rect x="4" y="-6" width="8" height="8" fill={c("#5a4a2a")} /></g>);
    case "zorro": return (<g><path d="M-22 -18 q-26 -4 -22 -30 q14 6 22 14z" fill={c("#e8702a")} /><path d="M-44 -48 q-3 8 4 10 q-1 -6 -4 -10z" fill={c("#fff")} /><ellipse cx="0" cy="-20" rx="20" ry="17" fill={c("#e8702a")} /><ellipse cx="4" cy="-14" rx="10" ry="10" fill={c("#fff")} /><path d="M-6 -52 q8 -2 22 0 q6 8 8 16 q-14 10 -34 0 q0 -10 4 -16z" fill={c("#e8702a")} /><path d="M-4 -52 l-3 -14 l11 8z M14 -54 l5 -13 l5 14z" fill={c("#e8702a")} /><circle cx="20" cy="-42" r="2.2" fill={c("#111")} /><circle cx="2" cy="-44" r="1.8" fill={c("#111")} /><path d="M-10 -36 q10 6 26 0 l3 6 q-16 8 -32 0z" fill={c("#d6264a")} /></g>);
    case "astronauta": return (<g><rect x="-16" y="-44" width="32" height="38" rx="9" fill={c("#eaf4fb")} /><rect x="-10" y="-34" width="20" height="10" fill={c("#2b4260")} opacity=".5" /><circle cx="0" cy="-58" r="16" fill={c("#eaf4fb")} /><ellipse cx="2" cy="-58" rx="11" ry="9" fill={c("#1f6fd1")} /><ellipse cx="-1" cy="-61" rx="4" ry="2.5" fill="#fff" opacity=".6" /><rect x="-26" y="-42" width="10" height="22" rx="5" fill={c("#d3dde8")} /><rect x="16" y="-42" width="10" height="22" rx="5" fill={c("#d3dde8")} /><rect x="-13" y="-8" width="10" height="12" rx="3" fill={c("#d3dde8")} /><rect x="3" y="-8" width="10" height="12" rx="3" fill={c("#d3dde8")} /></g>);
    default: return (<g><path d="M-24 -18 q-22 4 -26 -12 q12 -2 26 4z" fill={c("#2fae5a")} /><ellipse cx="0" cy="-20" rx="22" ry="17" fill={c("#3cc46a")} /><path d="M-4 -34 l-12 -26 l24 16z M10 -36 l8 -26 l10 22z" fill={c("#2a9a50")} opacity=".9" /><circle cx="16" cy="-38" r="12" fill={c("#3cc46a")} /><path d="M12 -48 l2 -9 l5 7z" fill={c("#e8c34a")} /><circle cx="20" cy="-40" r="2" fill={c("#111")} /><path d="M22 -33 q5 2 8 -1" stroke="#1a5a30" strokeWidth="1.5" fill="none" /><rect x="-12" y="-6" width="7" height="9" fill={c("#2a9a50")} /><rect x="6" y="-6" width="7" height="9" fill={c("#2a9a50")} /></g>);
  }
}

const ACTION_CLASS: Record<string, string> = { caminar: "walk 3s ease-in-out infinite", saltar: "jump .9s ease-in-out infinite", bailar: "dance .7s ease-in-out infinite", volar: "floaty 3s ease-in-out infinite", dormir: "bob 3.2s ease-in-out infinite" };
const CAM_CLASS: Record<string, string> = { fijo: "", travelling: "cam-travel 6s ease-in-out infinite", panoramica: "cam-pan 7s ease-in-out infinite", zoom: "cam-zoom 5s ease-in forwards", mano: "cam-hand .5s linear infinite" };
const STYLE_FILTER: Record<string, string> = { realista: "contrast(1.06) saturate(1.05)", animacion3d: "saturate(1.45) contrast(1.1) brightness(1.04)", acuarela: "blur(.7px) saturate(.75) brightness(1.12)", vhs: "contrast(1.2) saturate(1.5) hue-rotate(-10deg)", bn: "grayscale(1) contrast(1.2)" };
const PLANO: Record<string, { s: number; ty: number; blur: number; label: string }> = { general: { s: 0.95, ty: 146, blur: 0, label: "PLANO GENERAL" }, medio: { s: 1.9, ty: 176, blur: .6, label: "PLANO MEDIO" }, primer: { s: 3.6, ty: 262, blur: 1.6, label: "PRIMER PLANO" } };
const SOUND_LABEL: Record<string, string> = { musica: "♪ música suave", ambiente: "≈ ambiente y viento", voz: "“…” voz susurrada", silencio: "· casi silencio" };

export interface SceneProps extends BuilderChoice { animate?: boolean; id?: string; hud?: boolean; caption?: boolean }

export function SceneSketch({ sujeto = "zorro", accion, escenario, luz, plano = "medio", movimiento, estilo, sonido, animate = true, id = "s", hud = true }: SceneProps) {
  const p = LIGHTS[luz ?? "none"] ?? LIGHTS.none;
  const pl = PLANO[plano] ?? PLANO.medio;
  const a = animate && accion ? ACTION_CLASS[accion] : undefined;
  const cam = animate && movimiento ? CAM_CLASS[movimiento] : "";
  const filter = estilo ? STYLE_FILTER[estilo] : undefined;
  const sil = p.silhouette;
  return (
    <div className="vf relative aspect-video w-full overflow-hidden bg-black" style={{ border: "1px solid var(--color-line)" }}>
      <div className="absolute inset-0 overflow-hidden" style={{ filter }}>
        <svg viewBox="0 0 320 180" className="h-full w-full" style={{ animation: cam || undefined, transformOrigin: "50% 60%" }} role="img" aria-label="Boceto animado de la escena que estás construyendo">
          <g style={{ filter: pl.blur ? `blur(${pl.blur}px)` : undefined }}>
            <Background e={escenario} p={p} id={id} />
          </g>
          <g transform={`translate(160 ${pl.ty}) scale(${pl.s})`}>
            <ellipse cx="0" cy="2" rx="26" ry="4" fill="#000" opacity=".28" />
            <g style={{ animation: a, transformBox: "fill-box", transformOrigin: "50% 100%" }}>
              <Subject kind={sujeto} sil={sil} />
              {accion === "dormir" && <g fill="#eaf4fb" fontFamily="Chakra Petch" fontSize="12" fontWeight="700"><text x="20" y="-62" style={{ animation: animate ? "zzz 2.4s linear infinite" : undefined }}>Z</text><text x="30" y="-72" fontSize="9" style={{ animation: animate ? "zzz 2.4s .8s linear infinite" : undefined }}>z</text></g>}
            </g>
          </g>
          <rect width="320" height="180" fill={p.overlay} opacity={p.overlayOp} style={{ mixBlendMode: "multiply" }} />
          {p.neon && <g opacity=".22"><rect width="320" height="180" fill="#ff4fd8" style={{ mixBlendMode: "screen" }} /></g>}
        </svg>
        {estilo === "vhs" && <div className="pointer-events-none absolute inset-0" style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,.28) 0 1px, transparent 1px 3px)" }} />}
        {estilo === "acuarela" && <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(circle at 30% 20%, rgba(255,255,255,.28), transparent 50%), radial-gradient(circle at 80% 80%, rgba(255,255,255,.18), transparent 45%)" }} />}
      </div>
      {hud && (
        <>
          <div className="pointer-events-none absolute left-3 top-2 font-display text-[10px] tracking-widest text-white drop-shadow"><span className="rec">REC</span></div>
          <div className="pointer-events-none absolute right-3 top-2 font-display text-[10px] tracking-widest text-cyan drop-shadow">{pl.label}</div>
          <div className="pointer-events-none absolute bottom-2 left-3 flex items-end gap-2 font-display text-[10px] tracking-wider text-white drop-shadow">
            <span className="inline-flex h-3 items-end gap-[2px]" aria-hidden>{[0, 1, 2, 3, 4].map((i) => <i key={i} className="block w-[3px] origin-bottom bg-cyan" style={{ height: 12, animation: sonido && sonido !== "silencio" && animate ? `eq ${0.5 + i * 0.13}s ease-in-out infinite` : undefined, transform: sonido && sonido !== "silencio" ? undefined : "scaleY(.2)" }} />)}</span>
            {sonido ? SOUND_LABEL[sonido] : "sin sonido elegido"}
          </div>
          <div className="pointer-events-none absolute bottom-2 right-3 chip chip-coral bg-black/50">Boceto</div>
        </>
      )}
    </div>
  );
}
