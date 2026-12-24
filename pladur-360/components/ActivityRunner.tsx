"use client";
import { useState } from "react";
import { QuestionView, isAnswered } from "./quiz/Questions";

export default function ActivityRunner({ lessonId, activity, done, onDone }: { lessonId: number; activity: any; done: boolean; onDone: () => void }) {
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [res, setRes] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const byId: Record<string, any> = {}; res?.results?.forEach((r: any) => (byId[r.id] = r));
  async function check() {
    setBusy(true);
    const r = await fetch("/api/activity/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lessonId, answers }) });
    const j = await r.json(); setBusy(false);
    if (r.ok) { setRes(j); if (j.completed) onDone(); }
  }
  const all = activity.questions.every((q: any) => isAnswered(q, answers[q.id]));
  return (
    <div data-testid="activity">
      <p className="text-slate-600">{activity.instructions}</p>
      {done && <p className="mt-2 rounded bg-emerald-100 p-2 font-bold text-emerald-900" data-testid="activity-done">✅ Actividad completada.</p>}
      <div className="mt-3 space-y-4">
        {activity.questions.map((q: any, i: number) => (
          <QuestionView key={q.id} q={q} index={i} value={answers[q.id]} onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))}
            result={res ? { correct: byId[q.id]?.correct, expected: byId[q.id]?.expected, explanation: byId[q.id]?.explanation } : undefined} />
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <button className="btn btn-primary" onClick={check} disabled={busy || !all} data-testid="activity-check">Comprobar</button>
        {res && !res.completed && <button className="btn btn-ghost" onClick={() => setRes(null)}>Corregir mis respuestas</button>}
      </div>
      {res && <p className="mt-2 font-bold" role="status">{res.completed ? "¡Todo correcto!" : `Aciertos: ${res.score}%. Revisa lo marcado y vuelve a intentarlo.`}</p>}
    </div>
  );
}
