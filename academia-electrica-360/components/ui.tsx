import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./Icon";

export function Logo({ white = false, height = 38 }: { white?: boolean; height?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={white ? "/brand/logo-blanco.svg" : "/brand/logo.svg"} alt="Academia Eléctrica 360" style={{ height }} className="w-auto" />;
}

export function ProgressBar({ value, label, tone = "navy" }: { value: number; label?: string; tone?: "navy" | "gold" | "ok" }) {
  const v = Math.max(0, Math.min(100, value));
  const bg = tone === "gold" ? "bg-gold" : tone === "ok" ? "bg-ok" : "bg-navy";
  return (
    <div role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100} aria-label={label ?? "Progreso"} className="h-2.5 w-full overflow-hidden rounded-full bg-navy-100">
      <div className={`h-full rounded-full ${bg} transition-all`} style={{ width: `${v}%` }} />
    </div>
  );
}

export function Stat({ icon, label, value, hint }: { icon: string; label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="card flex items-start gap-3">
      <div className="rounded-xl bg-navy p-2.5 text-gold"><Icon name={icon} /></div>
      <div className="min-w-0">
        <div className="text-xs font-medium uppercase tracking-wide text-slate">{label}</div>
        <div className="text-2xl font-extrabold text-navy">{value}</div>
        {hint && <div className="text-xs text-slate">{hint}</div>}
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold text-navy sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 max-w-3xl text-slate">{subtitle}</p>}
        <div className="mt-3 h-1 w-16 rounded bg-gold" />
      </div>
      {actions}
    </div>
  );
}

export function Notice({ tone = "info", children, title }: { tone?: "info" | "warn" | "ok" | "bad"; children: ReactNode; title?: string }) {
  const t = { info: "border-navy/20 bg-navy-50 text-navy", warn: "border-gold bg-gold-100 text-navy", ok: "border-ok/30 bg-green-50 text-ok", bad: "border-bad/30 bg-red-50 text-bad" }[tone];
  return (
    <div role={tone === "bad" ? "alert" : "note"} className={`flex gap-3 rounded-xl border p-4 text-sm ${t}`}>
      <Icon name={tone === "warn" || tone === "bad" ? "warn" : "info"} className="mt-0.5 shrink-0" />
      <div>{title && <div className="font-bold">{title}</div>}{children}</div>
    </div>
  );
}

export const AVATARS = ["bolt", "flask", "star", "omega", "spark", "flame", "book", "trophy"];
export function Avatar({ name, avatar, size = 44 }: { name: string; avatar: string; size?: number }) {
  return (
    <div className="flex shrink-0 items-center justify-center rounded-full bg-navy text-gold ring-2 ring-gold/60" style={{ width: size, height: size }} title={name}>
      <Icon name={avatar} size={Math.round(size * 0.5)} />
    </div>
  );
}

/** Portada generada para módulos y lecciones (SVG con la identidad de marca). */
export function Cover({ label, title, variant = 0, className = "" }: { label: string; title: string; variant?: number; className?: string }) {
  const hue = ["#102B4E", "#0F3A5F", "#1C3F6E", "#13304F"][variant % 4];
  return (
    <svg viewBox="0 0 320 150" className={`w-full rounded-xl ${className}`} role="img" aria-label={`${label}: ${title}`}>
      <defs><linearGradient id={`cv${variant}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={hue} /><stop offset="1" stopColor="#0A1D38" /></linearGradient></defs>
      <rect width="320" height="150" fill={`url(#cv${variant})`} />
      <g fill="none" stroke="#D8B66A" strokeOpacity=".25" strokeWidth="1.5"><circle cx="270" cy="75" r="95" /><circle cx="270" cy="75" r="60" /><circle cx="270" cy="75" r="28" /></g>
      <path transform="translate(270 75) scale(1.1)" d="M0,-34 L-18,6 L-3,6 L-9,34 L18,-8 L2,-8 Z" fill="#D8B66A" />
      <text x="18" y="34" fontSize="11" fontWeight="700" fill="#D8B66A" letterSpacing="1.5">{label.toUpperCase()}</text>
      <foreignObject x="16" y="44" width="200" height="90"><div style={{ color: "#fff", fontWeight: 800, fontSize: 17, lineHeight: 1.15, fontFamily: "inherit" }}>{title}</div></foreignObject>
    </svg>
  );
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="card text-center">
      <div className="mx-auto mb-2 w-fit rounded-full bg-navy-50 p-3 text-navy"><Icon name="info" /></div>
      <div className="font-bold text-navy">{title}</div>
      {children && <p className="mx-auto mt-1 max-w-xl text-sm text-slate">{children}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export const LinkButton = ({ href, children, variant = "primary" }: { href: string; children: ReactNode; variant?: "primary" | "gold" | "ghost" }) => (
  <Link href={href} className={`btn-${variant}`}>{children}</Link>
);

export function fmtDate(d: string | Date, withTime = false) {
  const x = new Date(d);
  return x.toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric", ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}) });
}
