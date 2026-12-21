/** Símbolos esquemáticos usados en el laboratorio y en los ejercicios de identificación (viewBox 64×64, terminales en (2,32) y (62,32)). */
export const NAMES: Record<string, string> = { bulb: "Bombilla", battery: "Batería", switch: "Interruptor", resistor: "Resistencia" };

export function SymbolInner({ kind, lit = 0, closed = true, burnt = false }: { kind: string; lit?: number; closed?: boolean; burnt?: boolean }) {
  const common = { fill: "none", stroke: "#102B4E", strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (kind) {
    case "bulb":
      return (<g {...common}>
        {lit > 0.03 && <circle cx="32" cy="32" r={20 + Math.min(lit, 1.2) * 7} stroke="#F2C230" strokeOpacity={Math.min(lit, 1) * 0.55} strokeWidth="5" />}
        <circle cx="32" cy="32" r="16" fill={burnt ? "#6B6F78" : lit > 0.03 ? `rgba(255,214,70,${Math.min(0.3 + lit * 0.7, 1)})` : "#EEF1F6"} />
        {burnt ? <path d="M24 24l5 6-3 4 6 6" stroke="#fff" /> : <path d="M22 22l20 20M42 22L22 42" />}
        <path d="M2 32h14M48 32h14" /></g>);
    case "battery":
      return (<g {...common}><path d="M2 32h24M36 32h26" /><path d="M26 14v36" /><path d="M36 22v20" strokeWidth="7" />
        <text x="8" y="24" fontSize="13" fill="#D9484E" stroke="none" fontWeight="800">+</text><text x="46" y="26" fontSize="16" fill="#2F7BE0" stroke="none" fontWeight="800">−</text></g>);
    case "switch":
      return (<g {...common}><circle cx="16" cy="34" r="3.5" fill="#102B4E" /><circle cx="48" cy="34" r="3.5" fill="#102B4E" /><path d="M2 34h11M51 34h11" />{closed ? <path d="M16 34h32" /> : <path d="M16 34l28-17" />}</g>);
    case "resistor":
      return (<g {...common}><path d="M2 32h10l4-10 8 20 8-20 8 20 4-10h18" /></g>);
    default: return null;
  }
}
export function Symbol({ kind, size = 64, lit = 0, closed = true }: { kind: string; size?: number; lit?: number; closed?: boolean }) {
  return <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={NAMES[kind] ?? kind}><SymbolInner kind={kind} lit={lit} closed={closed} /></svg>;
}
