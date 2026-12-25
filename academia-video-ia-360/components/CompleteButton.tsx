"use client";
import { useState } from "react";
import { call } from "@/lib/client";
export function CompleteButton({ lessonId, activityPassed, completed }: { lessonId: number; activityPassed: boolean; completed: boolean }) {
  const [done, setDone] = useState(completed); const [err, setErr] = useState("");
  if (done) return <p className="text-ok" data-testid="completed">Lección completada ✓</p>;
  return (
    <div>
      <button className="btn" data-testid="complete" onClick={async () => { const r = await call(`/api/lessons/${lessonId}/complete`, "POST", {}); if (r.ok) setDone(true); else setErr(r.data.error ?? "Error"); }}>Marcar lección como completada</button>
      {!activityPassed && <p className="mt-1 text-xs text-ink2">Necesitas superar la actividad primero.</p>}
      {err && <p role="alert" className="mt-1 text-sm text-coral">{err}</p>}
    </div>
  );
}
