export function Isotipo({ size = 36, className = "" }: { size?: number; className?: string }) {
  // Círculo abierto de 360° (cian) con un triángulo de «play» blanco dentro
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} role="img" aria-label="Isotipo de Academia Vídeo IA 360">
      <path d="M52.7 18.4 A26 26 0 1 0 58 32" fill="none" stroke="#2DE2E6" strokeWidth="5" strokeLinecap="butt" />
      <path d="M26 21 L26 43 L45 32 Z" fill="#FFFFFF" />
    </svg>
  );
}

export function Logo({ size = 34, subtitle = false }: { size?: number; subtitle?: boolean }) {
  return (
    <span className="inline-flex items-center gap-3">
      <Isotipo size={size} />
      <span className="leading-none">
        <span className="font-display font-bold tracking-wide text-ink block" style={{ fontSize: size * 0.5 }}>
          ACADEMIA <span className="text-cyan">VÍDEO IA</span> 360
        </span>
        {subtitle && <span className="text-ink2 block mt-1" style={{ fontSize: Math.max(10, size * 0.3) }}>Imagina. Describe. Crea vídeo con IA.</span>}
      </span>
    </span>
  );
}
