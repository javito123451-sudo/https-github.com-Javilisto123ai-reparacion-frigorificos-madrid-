import type { ReactNode } from "react";
import { BRAND } from "@/lib/brand";

const { grafito: G, naranja: O, cemento: C } = BRAND.colors;
const PLACA = "#e9ebe6", PLACA_S = "#8d9690", ASL = "#f3d97a", PERFIL = "#6b7782";

const font = { fontFamily: "Inter, Arial, sans-serif" } as const;

function Defs() {
  return (
    <defs>
      <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="8" stroke="#9aa3aa" strokeWidth="1.5" />
      </pattern>
      <pattern id="wool" width="14" height="14" patternUnits="userSpaceOnUse">
        <path d="M0 7 q3.5 -6 7 0 t7 0" fill="none" stroke="#d1b24a" strokeWidth="1.2" />
      </pattern>
      <marker id="dot" markerWidth="6" markerHeight="6" refX="3" refY="3"><circle cx="3" cy="3" r="2.5" fill={G} /></marker>
    </defs>
  );
}

type Hl = "placa" | "montante" | "aislamiento" | "tornillo" | "junta" | null;
const hl = (cur: Hl, id: Exclude<Hl, null>) => (cur === id ? { stroke: O, strokeWidth: 4 } : {});

/** Sección esquemática de un tabique (corte transversal en planta). Sin cotas: dibujo didáctico. */
export function SeccionTabique({ mode = "labels", highlight = null }: { mode?: "labels" | "hotspots" | "plain"; highlight?: Hl }) {
  const spot = (n: number, x: number, y: number) =>
    mode === "hotspots" ? (
      <g key={n}>
        <circle cx={x} cy={y} r="13" fill={O} stroke={G} strokeWidth="2" />
        <text x={x} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill={G} {...font}>{n}</text>
      </g>
    ) : null;
  const label = (txt: string, n: number, x: number, y: number, tx: number, ty: number) =>
    mode === "labels" ? (
      <g key={n}>
        <line x1={x} y1={y} x2={tx} y2={ty} stroke={G} strokeWidth="1.5" markerStart="url(#dot)" />
        <text x={tx < x ? tx - 6 : tx + 6} y={ty + 4} textAnchor={tx < x ? "end" : "start"} fontSize="14" fontWeight="600" fill={G} {...font}>{n}. {txt}</text>
      </g>
    ) : null;
  return (
    <svg viewBox="0 0 700 340" width="100%" role="img" aria-label="Sección esquemática de un tabique PYL" xmlns="http://www.w3.org/2000/svg">
      <Defs />
      <rect width="700" height="340" fill="#fff" />
      <text x="20" y="26" fontSize="13" fontWeight="700" fill="#51606c" {...font}>SECCIÓN TRANSVERSAL (vista en planta) · Esquema sin escala</text>
      <g transform="translate(70,0)">
      {/* aislamiento */}
      <rect x="180" y="50" width="160" height="260" fill={ASL} opacity="0.55" {...hl(highlight, "aislamiento")} />
      <rect x="180" y="50" width="160" height="260" fill="url(#wool)" />
      {/* placas */}
      <rect x="150" y="50" width="30" height="260" fill={PLACA} stroke={PLACA_S} strokeWidth="2" {...hl(highlight, "placa")} />
      <rect x="340" y="50" width="30" height="260" fill={PLACA} stroke={PLACA_S} strokeWidth="2" {...(highlight === "placa" ? { stroke: O, strokeWidth: 4 } : {})} />
      {/* montante (C): alma entre placas, alas contra las placas, labios hacia dentro */}
      <path d="M184 100 H336 V150 H324 V112 H196 V150 H184 Z" fill={PERFIL} stroke={highlight === "montante" ? O : G} strokeWidth={highlight === "montante" ? 4 : 1.5} />
      {/* otra posición del montante, más abajo, para mostrar repetición (fuera del corte: tenue) */}
      {/* tornillo */}
      <g {...hl(highlight, "tornillo")}>
        <rect x="143" y="118" width="7" height="14" fill="#2b3a46" />
        <line x1="150" y1="125" x2="196" y2="125" stroke="#2b3a46" strokeWidth="3" />
      </g>
      {/* junta: cinta + pasta */}
      <g>
        <line x1="150" y1="238" x2="150" y2="258" stroke={C} strokeWidth="1" />
        <rect x="145" y="228" width="5" height="40" fill="#ffffff" stroke={highlight === "junta" ? O : "#b9a77a"} strokeWidth={highlight === "junta" ? 4 : 1.5} />
        <line x1="150" y1="228" x2="150" y2="268" stroke="#4a9" strokeWidth="2" strokeDasharray="1 0" />
      </g>
      <line x1="150" y1="248" x2="180" y2="248" stroke={PLACA_S} strokeWidth="1" strokeDasharray="3 3" />
      <text x="410" y="296" fontSize="12" fill="#51606c" {...font}>Cámara entre placas</text>
      {mode === "labels" && (
        <>
          {label("Placa de yeso laminado", 1, 365, 80, 420, 72)}
          {label("Montante (perfil en C)", 2, 330, 108, 420, 120)}
          {label("Aislamiento en la cámara", 3, 300, 200, 420, 190)}
          {label("Tornillo", 4, 146, 125, 112, 90)}
          {label("Cinta y pasta de juntas", 5, 147, 248, 112, 286)}
        </>
      )}
      {spot(1, 165, 190)}{spot(2, 260, 130)}{spot(3, 260, 210)}{spot(4, 130, 125)}{spot(5, 130, 248)}
      </g>
    </svg>
  );
}

function Panel({ x, title, children }: { x: number; title: string; children: ReactNode }) {
  return (
    <g transform={`translate(${x},0)`}>
      <rect x="0" y="40" width="200" height="250" fill="#f6f8f9" stroke={C} />
      {children}
      <text x="100" y="316" textAnchor="middle" fontSize="15" fontWeight="800" fill={G} {...font}>{title}</text>
    </g>
  );
}

export function TresFamilias() {
  return (
    <svg viewBox="0 0 640 340" width="100%" role="img" aria-label="Tabique, trasdosado y techo" xmlns="http://www.w3.org/2000/svg">
      <Defs />
      <rect width="640" height="340" fill="#fff" />
      <g transform="translate(4,0)">
        <Panel x={0} title="TABIQUE">
          <rect x="45" y="60" width="18" height="210" fill={PLACA} stroke={PLACA_S} strokeWidth="2" />
          <rect x="137" y="60" width="18" height="210" fill={PLACA} stroke={PLACA_S} strokeWidth="2" />
          <rect x="63" y="60" width="74" height="210" fill={ASL} opacity="0.5" />
          <path d="M66 140 H134 V170 H126 V148 H74 V170 H66 Z" fill={PERFIL} stroke={G} />
          <text x="100" y="52" textAnchor="middle" fontSize="11" fill="#51606c" {...font}>placa · estructura · placa</text>
        </Panel>
        <Panel x={215} title="TRASDOSADO">
          <rect x="25" y="60" width="50" height="210" fill="url(#hatch)" stroke={PLACA_S} strokeWidth="2" />
          <text x="50" y="170" textAnchor="middle" fontSize="11" fill="#51606c" transform="rotate(-90 50 170)" {...font}>MURO EXISTENTE</text>
          <rect x="130" y="60" width="18" height="210" fill={PLACA} stroke={PLACA_S} strokeWidth="2" />
          <path d="M80 140 H126 V170 H118 V148 H80 Z" fill={PERFIL} stroke={G} />
          <rect x="76" y="60" width="52" height="210" fill={ASL} opacity="0.4" />
          <text x="100" y="52" textAnchor="middle" fontSize="11" fill="#51606c" {...font}>muro · estructura · placa</text>
        </Panel>
        <Panel x={430} title="TECHO">
          <rect x="15" y="60" width="170" height="26" fill="url(#hatch)" stroke={PLACA_S} strokeWidth="2" />
          <text x="100" y="78" textAnchor="middle" fontSize="11" fill="#51606c" {...font}>FORJADO</text>
          <line x1="55" y1="86" x2="55" y2="170" stroke={G} strokeWidth="2" /><line x1="145" y1="86" x2="145" y2="170" stroke={G} strokeWidth="2" />
          <rect x="35" y="170" width="130" height="14" fill={PERFIL} stroke={G} />
          <rect x="15" y="184" width="170" height="18" fill={PLACA} stroke={PLACA_S} strokeWidth="2" />
          <text x="100" y="230" textAnchor="middle" fontSize="11" fill="#51606c" {...font}>cuelgues · perfiles · placa</text>
        </Panel>
      </g>
    </svg>
  );
}

export function AlzadoEstructura() {
  const xs = [120, 220, 320, 420, 520];
  return (
    <svg viewBox="0 0 640 340" width="100%" role="img" aria-label="Alzado esquemático de la estructura" xmlns="http://www.w3.org/2000/svg">
      <Defs />
      <rect width="640" height="340" fill="#fff" />
      <text x="20" y="26" fontSize="13" fontWeight="700" fill="#51606c" {...font}>ALZADO DE LA ESTRUCTURA (sin placas) · Esquema sin escala</text>
      <rect x="60" y="50" width="520" height="14" fill="url(#hatch)" stroke={PLACA_S} /><text x="590" y="62" fontSize="11" fill="#51606c" {...font}>techo</text>
      <rect x="60" y="276" width="520" height="14" fill="url(#hatch)" stroke={PLACA_S} /><text x="590" y="288" fontSize="11" fill="#51606c" {...font}>suelo</text>
      <rect x="80" y="64" width="480" height="10" fill={PERFIL} stroke={G} />
      <rect x="80" y="266" width="480" height="10" fill={PERFIL} stroke={G} />
      {xs.map((x) => (<rect key={x} x={x - 5} y="74" width="10" height="192" fill={O} stroke={G} />))}
      <text x="270" y="96" textAnchor="middle" fontSize="12" fontWeight="700" fill={G} {...font}>Canal superior</text>
      <text x="80" y="318" fontSize="13" fontWeight="700" fill={G} {...font}>Canal inferior</text>
      <text x="262" y="318" fontSize="13" fontWeight="700" fill={O} {...font}>Montantes (verticales)</text>
      <g stroke={G} strokeWidth="1.5"><line x1="220" y1="170" x2="320" y2="170" /><line x1="220" y1="164" x2="220" y2="176" /><line x1="320" y1="164" x2="320" y2="176" /></g>
      <text x="270" y="162" textAnchor="middle" fontSize="12" fill={G} {...font}>separación según sistema</text>
    </svg>
  );
}

export function ComponentesDiagram() {
  const items: Array<[string, ReactNode]> = [
    ["Placa", <rect key="a" x="-26" y="-28" width="52" height="56" fill={PLACA} stroke={PLACA_S} strokeWidth="2" />],
    ["Canal (U)", <path key="b" d="M-24 -26 V26 H24 V-26" fill="none" stroke={PERFIL} strokeWidth="9" />],
    ["Montante (C)", <path key="c" d="M-14 -28 H14 V-20 H-6 V20 H14 V28 H-14 Z" fill={O} stroke={G} />],
    ["Aislamiento", <g key="d"><rect x="-26" y="-24" width="52" height="48" fill={ASL} opacity="0.6" /><rect x="-26" y="-24" width="52" height="48" fill="url(#wool)" /></g>],
    ["Tornillo", <g key="e"><rect x="-8" y="-28" width="16" height="6" fill="#2b3a46" /><path d="M-3 -22 H3 L0 28 Z" fill="#6b7782" stroke="#2b3a46" /></g>],
    ["Cinta y pasta", <g key="f"><rect x="-28" y="-6" width="56" height="12" fill="#fff" stroke="#b9a77a" strokeWidth="2" /><rect x="-28" y="-1" width="56" height="2" fill="#4a9" /></g>],
    ["Anclaje", <g key="g"><rect x="-6" y="-26" width="12" height="40" rx="2" fill="#9aa3aa" stroke={G} /><circle cx="0" cy="-26" r="8" fill="#9aa3aa" stroke={G} /></g>],
    ["Banda estanca", <rect key="h" x="-28" y="-5" width="56" height="10" rx="3" fill="#3a3f45" />],
  ];
  return (
    <svg viewBox="0 0 640 340" width="100%" role="img" aria-label="Componentes de un sistema PYL" xmlns="http://www.w3.org/2000/svg">
      <Defs />
      <rect width="640" height="340" fill="#fff" />
      <text x="20" y="26" fontSize="13" fontWeight="700" fill="#51606c" {...font}>COMPONENTES DE UN SISTEMA (representación esquemática)</text>
      {items.map(([name, shape], i) => {
        const cx = 85 + (i % 4) * 155, cy = 100 + Math.floor(i / 4) * 120;
        return (
          <g key={name} transform={`translate(${cx},${cy})`}>
            <rect x="-62" y="-52" width="124" height="104" rx="10" fill="#f6f8f9" stroke={C} />
            <g transform="translate(0,-6)">{shape}</g>
            <text x="0" y="46" textAnchor="middle" fontSize="13" fontWeight="700" fill={G} {...font}>{name}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function DiagramByKey({ k }: { k: string }) {
  if (k === "seccion-tabique") return <SeccionTabique mode="labels" />;
  if (k === "seccion-tabique-hotspots") return <SeccionTabique mode="hotspots" />;
  if (k.startsWith("seccion-tabique-highlight-")) return <SeccionTabique mode="plain" highlight={k.replace("seccion-tabique-highlight-", "") as Hl} />;
  if (k === "tres-familias") return <TresFamilias />;
  if (k === "alzado-estructura") return <AlzadoEstructura />;
  if (k === "componentes") return <ComponentesDiagram />;
  return <div className="p-4 text-sm text-red-700">Diagrama «{k}» no definido.</div>;
}
