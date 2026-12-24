"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function CertClaim({ moduleId, pending, exam }: { moduleId: number; pending: number; exam: number | null }) {
  const r = useRouter(); const [err, setErr] = useState<string | null>(null);
  const ready = pending === 0 && exam !== null;
  return (<div className="mt-2 text-sm">
    <ul className="space-y-1"><li>{pending === 0 ? "✅" : "⬜"} Todas las lecciones completadas {pending > 0 && `(faltan ${pending})`}</li><li>{exam !== null ? "✅" : "⬜"} Examen final aprobado {exam !== null && `(${exam}%)`}</li></ul>
    <button className="btn btn-primary mt-3" disabled={!ready} data-testid="claim-cert" onClick={async () => { const x = await fetch("/api/certificates", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ moduleId }) }); const j = await x.json(); if (!x.ok) setErr(j.error); else { r.push(`/certificado/${j.code}`); r.refresh(); } }}>Emitir certificado</button>
    {err && <p role="alert" className="mt-1 text-red-700">{err}</p>}</div>);
}
