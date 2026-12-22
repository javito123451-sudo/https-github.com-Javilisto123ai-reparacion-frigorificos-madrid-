"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { call } from "@/lib/client";
import { QuestionInput, initialValue, isAnswered } from "./QuestionInput";

export function ActivityMatch({ lessonId, activity, passed: p0 }: { lessonId: number; activity: { title: string; intro: string; passRule: string; data: any }; passed: boolean }) {
  const router = useRouter();
  const [val, setVal] = useState<number[]>(initialValue("match", activity.data) as number[]);
  const [res, setRes] = useState<{ passed: boolean; correct: number; total: number; detail: boolean[]; explanations?: string[] } | null>(null);
  const [passed, setPassed] = useState(p0);
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function check() {
    setBusy(true); setErr("");
    const r = await call<any>(`/api/lessons/${lessonId}/activity`, "POST", { response: val });
    setBusy(false);
    if (!r.ok) return setErr(r.data.error ?? "Error");
    setRes(r.data); if (r.data.passed) { setPassed(true); router.refresh(); }
  }
  return (
    <div>
      <p className="mb-4 text-ink2">{activity.intro}</p>
      <QuestionInput name="activity" type="match" data={activity.data} value={val} onChange={(v) => { setVal(v); setRes(null); }} pairResult={res?.detail} />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button className="btn btn-primary" onClick={check} disabled={busy || !isAnswered("match", val)} data-testid="activity-check">{busy ? "Comprobando…" : "Comprobar"}</button>
        <span className="text-sm text-ink2">{activity.passRule}</span>
      </div>
      {err && <p role="alert" className="mt-3 text-coral">{err}</p>}
      {res && !res.passed && <p role="status" className="mt-3 text-coral" data-testid="activity-result">{res.correct} de {res.total} bien. Revisa los marcados en rojo y prueba otra vez.</p>}
      {res?.passed && (
        <div className="mt-3" role="status" data-testid="activity-result">
          <p className="text-ok">¡Actividad superada! {res.correct} de {res.total}.</p>
          <ul className="mt-2 space-y-1 text-sm text-ink2">{res.explanations?.map((e) => <li key={e}>• {e}</li>)}</ul>
        </div>
      )}
      {passed && !res && <p className="mt-3 text-ok" data-testid="activity-result">Actividad superada ✓</p>}
    </div>
  );
}
