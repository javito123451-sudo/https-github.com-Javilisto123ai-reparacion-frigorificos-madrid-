// Portadas generativas de módulos y lecciones (SVG propio, sin imágenes externas)
function hash(s: string) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

export function Cover({ seed, label, pending = false, className = "" }: { seed: string; label: string; pending?: boolean; className?: string }) {
  const h = hash(seed);
  const a = h % 360, shapes = 6;
  const items = Array.from({ length: shapes }, (_, i) => {
    const r = (h >> (i * 4)) & 255;
    return { x: 20 + (r % 80) * 2.2, y: 14 + ((r * 7) % 60) * 1.3, s: 10 + (r % 38), t: r % 3 };
  });
  return (
    <svg viewBox="0 0 240 135" className={className} role="img" aria-label={`Portada: ${label}`} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`g${h}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#0C1626" /><stop offset="1" stopColor={pending ? "#101C2E" : "#0f2a44"} /></linearGradient>
      </defs>
      <rect width="240" height="135" fill={`url(#g${h})`} />
      {Array.from({ length: 12 }, (_, i) => <line key={"v" + i} x1={i * 20} y1="0" x2={i * 20} y2="135" stroke="#2B4260" strokeOpacity=".35" />)}
      {Array.from({ length: 7 }, (_, i) => <line key={"h" + i} x1="0" y1={i * 20} x2="240" y2={i * 20} stroke="#2B4260" strokeOpacity=".35" />)}
      {items.map((it, i) =>
        it.t === 0 ? <circle key={i} cx={it.x} cy={it.y} r={it.s / 2} fill="none" stroke={i % 2 ? "#2DE2E6" : "#1F6FD1"} strokeOpacity={pending ? .35 : .85} strokeWidth="1.5" /> :
        it.t === 1 ? <rect key={i} x={it.x} y={it.y} width={it.s} height={it.s * .6} fill="none" stroke={i % 2 ? "#2DE2E6" : "#1F6FD1"} strokeOpacity={pending ? .35 : .85} strokeWidth="1.5" /> :
        <path key={i} d={`M${it.x} ${it.y} l${it.s} 0 l-${it.s / 2} ${it.s * .8} z`} fill="none" stroke={i % 2 ? "#2DE2E6" : "#1F6FD1"} strokeOpacity={pending ? .35 : .85} strokeWidth="1.5" />)}
      <path d="M8 22 V8 H22 M218 8 H232 V22 M232 113 V127 H218 M22 127 H8 V113" fill="none" stroke="#2DE2E6" strokeWidth="2" />
      <circle cx="214" cy="21" r="4" fill="#FF3D5A" opacity={pending ? .3 : 1} />
      <text x="16" y="124" fill="#EAF4FB" fontFamily="Chakra Petch, sans-serif" fontWeight="700" fontSize="13" opacity={pending ? .7 : 1}>{label.slice(0, 26)}</text>
      <text x="228" y="42" fill="#9DB1C5" fontFamily="Chakra Petch, sans-serif" fontSize="9" textAnchor="end" opacity=".8">{(a % 90).toString().padStart(2, "0")}°</text>
    </svg>
  );
}
