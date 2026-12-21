"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { issueCertificateAction } from "@/app/actions/learning";

export function IssueButton({ scope, id }: { scope: "lesson" | "course"; id: number }) {
  const [p, start] = useTransition(); const [m, setM] = useState(""); const r = useRouter();
  return <><button className="btn-gold" disabled={p} onClick={() => start(async () => { const x = await issueCertificateAction(scope, id); setM(x.message ?? ""); if (x.ok) r.refresh(); })}>Obtener certificado</button>{m && <p role="alert" className="mt-1 text-xs text-bad">{m}</p>}</>;
}
