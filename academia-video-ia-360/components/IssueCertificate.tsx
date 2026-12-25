"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { call } from "@/lib/client";
export function IssueCertificate({ eligible }: { eligible: boolean }) {
  const r = useRouter(); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  return (<div><button className="btn btn-primary" disabled={!eligible || busy} data-testid="issue-cert" onClick={async () => { setBusy(true); const x = await call<{ code: string }>("/api/certificates/issue", "POST", {}); if (x.ok) r.push(`/certificado/${x.data.code}`); else { setErr(x.data.error ?? "Error"); setBusy(false); } }}>Emitir mi certificado</button>
    {!eligible && <p className="mt-2 text-sm text-ink2">Aún no cumples todos los criterios.</p>}{err && <p role="alert" className="mt-2 text-coral">{err}</p>}</div>);
}
