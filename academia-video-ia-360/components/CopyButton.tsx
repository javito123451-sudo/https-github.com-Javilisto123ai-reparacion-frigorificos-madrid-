"use client";
import { useState } from "react";
export function CopyButton({ text, label = "Copiar" }: { text: string; label?: string }) {
  const [ok, setOk] = useState(false);
  return <button className="btn btn-sm" onClick={async () => { try { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1600); } catch { /* sin portapapeles */ } }}>{ok ? "¡Copiado!" : label}</button>;
}
