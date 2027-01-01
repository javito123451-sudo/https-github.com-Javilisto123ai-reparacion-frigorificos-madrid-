import { ReactNode } from 'react';

export function Slider({ label, value, min, max, step, onChange, fmt, hint, id }: {
  label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void;
  fmt: (v: number) => string; hint?: string; id: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className="slider" title={hint}>
      <span className="slider-top"><span>{label}</span><b data-testid={`${id}-value`}>{fmt(value)}</b></span>
      <input type="range" data-testid={id} min={min} max={max} step={step} value={value}
        style={{ ['--pct' as string]: `${pct}%` }} onChange={(e) => onChange(parseFloat(e.target.value))} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function Card({ title, right, children, className = '' }: { title: string; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`card ${className}`}>
      <header><h2>{title}</h2>{right}</header>
      {children}
    </section>
  );
}

export function Switch({ on, onChange, label, id }: { on: boolean; onChange: (v: boolean) => void; label: string; id: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} data-testid={id}
      className={`switch ${on ? 'on' : ''}`} onClick={() => onChange(!on)}><i /></button>
  );
}
