import type { ReactNode } from "react";
import { BRAND } from "@/lib/brand";

const { grafito, naranja, cemento, blanco } = BRAND.colors;

/** Isotipo: sección de tabique (placa · perfil · placa) dentro de un anillo de 360°. */
export function Isotipo({ size = 48, bg = true }: { size?: number; bg?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="Isotipo PLADUR 360" xmlns="http://www.w3.org/2000/svg">
      {bg && <rect width="120" height="120" rx="22" fill={grafito} />}
      <path d="M60 14 A46 46 0 1 1 22 34" fill="none" stroke={naranja} strokeWidth="6" strokeLinecap="round" />
      <path d="M27.5 40.2 L26.5 27.4 L14.3 31.2 Z" fill={naranja} stroke={naranja} strokeWidth="3" strokeLinejoin="round" />
      {/* placas */}
      <rect x="36" y="32" width="10" height="56" fill={blanco} />
      <rect x="74" y="32" width="10" height="56" fill={blanco} />
      {/* montante (C) */}
      <path d="M52 36 H68 V42 H58 V78 H68 V84 H52 Z" fill={naranja} />
      <path d="M60 52 h0" stroke={cemento} />
    </svg>
  );
}

export function Logo({ height = 40, inverse = false }: { height?: number; inverse?: boolean }) {
  const text = inverse ? blanco : grafito;
  const w = height * 5.6;
  return (
    <svg width={w} height={height} viewBox="0 0 560 100" role="img" aria-label="PLADUR 360" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(0,0) scale(0.83)">
        <Isotipo size={120} bg />
      </g>
      <text x="112" y="58" fontFamily="Inter, 'Helvetica Neue', Arial, sans-serif" fontWeight="800" fontSize="50" letterSpacing="2" fill={text}>
        PLADUR <tspan fill={naranja}>360</tspan>
      </text>
      <text x="114" y="84" fontFamily="Inter, 'Helvetica Neue', Arial, sans-serif" fontWeight="500" fontSize="14" letterSpacing="1.2" fill={inverse ? cemento : "#51606c"}>
        APRENDE A CONSTRUIR. DOMINA CADA DETALLE.
      </text>
    </svg>
  );
}

export type IconName =
  | "placa" | "canal" | "montante" | "tornillo" | "aislamiento" | "nivel" | "techo" | "trasdosado" | "seguridad" | "calculo";

/** Iconografía propia (trazo 2px, estilo técnico). */
export function PylIcon({ name, size = 24, color = "currentColor" }: { name: IconName; size?: number; color?: string }) {
  const p = { fill: "none", stroke: color, strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const paths: Record<IconName, ReactNode> = {
    placa: (<><rect x="4" y="3" width="16" height="18" rx="1" {...p} /><path d="M4 8h16M4 16h16" {...p} strokeDasharray="2 2" /></>),
    canal: (<path d="M5 5v14h14V5" {...p} />),
    montante: (<path d="M8 4h8v3h-5v10h5v3H8z" {...p} />),
    tornillo: (<><path d="M8 3h8M12 3v3M10 6h4l-1 14-1 2-1-2z" {...p} /></>),
    aislamiento: (<><rect x="4" y="5" width="16" height="14" rx="1" {...p} /><path d="M4 10c3-3 5 3 8 0s5 3 8 0M4 15c3-3 5 3 8 0s5 3 8 0" {...p} /></>),
    nivel: (<><rect x="2" y="9" width="20" height="6" rx="1" {...p} /><circle cx="12" cy="12" r="1.6" {...p} /></>),
    techo: (<><path d="M3 5h18M7 5v5M17 5v5M3 14h18v3H3z" {...p} /></>),
    trasdosado: (<><path d="M4 4v16M8 6v12M12 4h8v16h-8" {...p} /></>),
    seguridad: (<><path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z" {...p} /><path d="M9 12l2 2 4-4" {...p} /></>),
    calculo: (<><rect x="5" y="3" width="14" height="18" rx="2" {...p} /><path d="M8 7h8M8 12h2M12 12h2M8 16h2M12 16h2" {...p} /></>),
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      {paths[name]}
    </svg>
  );
}

/** Portada de módulo / lección (patrón arquitectónico de líneas). */
export function Cover({ kicker, title, number, width = 640, height = 360, icon = "placa" }: {
  kicker: string; title: string; number: string; width?: number; height?: number; icon?: IconName;
}) {
  const lines = title.length > 28 ? [title.slice(0, title.lastIndexOf(" ", 28)), title.slice(title.lastIndexOf(" ", 28) + 1)] : [title];
  return (
    <svg width={width} height={height} viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label={`${kicker}: ${title}`}>
      <rect width="640" height="360" fill={grafito} />
      <g stroke="#2a4155" strokeWidth="1">
        {Array.from({ length: 17 }).map((_, i) => (<line key={`v${i}`} x1={i * 40} y1="0" x2={i * 40} y2="360" />))}
        {Array.from({ length: 10 }).map((_, i) => (<line key={`h${i}`} x1="0" y1={i * 40} x2="640" y2={i * 40} />))}
      </g>
      <rect x="430" y="40" width="22" height="280" fill={blanco} opacity="0.92" />
      <rect x="520" y="40" width="22" height="280" fill={blanco} opacity="0.92" />
      <path d="M462 52 H510 V68 H478 V292 H510 V308 H462 Z" fill={naranja} />
      <text x="40" y="70" fontFamily="Inter, Arial, sans-serif" fontSize="18" fontWeight="700" letterSpacing="3" fill={naranja}>{kicker.toUpperCase()}</text>
      <text x="36" y="250" fontFamily="Inter, Arial, sans-serif" fontSize="150" fontWeight="800" fill="#ffffff" opacity="0.08">{number}</text>
      {lines.map((l, i) => (
        <text key={i} x="40" y={160 + i * 40} fontFamily="Inter, Arial, sans-serif" fontSize="34" fontWeight="800" fill="#fff">{l}</text>
      ))}
      <g transform="translate(40,300)"><g transform="scale(0.5)"><Isotipo size={48} bg={false} /></g></g>
      <text x="70" y="323" fontFamily="Inter, Arial, sans-serif" fontSize="14" fontWeight="700" letterSpacing="2" fill={cemento}>PLADUR 360</text>
      <g transform="translate(560,300)" color={cemento}><PylIcon name={icon} size={28} color={cemento} /></g>
    </svg>
  );
}
