"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { QuestionView, isAnswered, type PubQ } from "./Questions";

interface Attempt { id: number; score_pct: string; passed: boolean; created_at: string }

export default function QuizRunner({ scope, id, title, onPassed }: { scope: "lesson" | "module_final"; id: number; title?: string; onPassed?: () => void }) {
  const [qs, setQs] = useState<PubQ[] | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [res, setRes] = useState<any>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const r = await fetch(`/api/quiz?scope=${scope}&id=${id}`);
    const j = await r.json();
    if (!r.ok) { setErr(j.error); return; }
    setQs(j.questions); setAttempts(j.attempts);
  }, [scope, id]);
  useEffect(() => { load(); }, [load]);

  async function submit() {
    if (!qs) return;
    const missing = qs.filter((q) => !isAnswered(q, answers[String(q.id)])).length;
    if (missing && !confirm(`Te quedan ${missing} pregunta(s) sin responder. ¿Corregir de todos modos?`)) return;
    setBusy(true); setErr(null);
    const r = await fetch("/api/quiz/submit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ scope, id, answers }) });
    const j = await r.json(); setBusy(false);
    if (!r.ok) { setErr(j.error ?? "Error al corregir"); return; }
    setRes(j); load();
    if (j.passed) onPassed?.();
    window.scrollTo({ top: document.getElementById("quiz-top")?.offsetTop ?? 0, behavior: "smooth" });
  }
  function retry() { setRes(null); setAnswers({}); }

  if (err && !qs) return <p role="alert" className="text-red-700">{err}</p>;
  if (!qs) return <p>Cargando examen…</p>;
  const byId: Record<string, any> = {};
  res?.detail?.forEach((d: any) => (byId[String(d.questionId)] = d));
  return (
    <section id="quiz-top" aria-label={title ?? "Examen"} data-testid="quiz">
      {res && (
        <div className={`mb-4 rounded-xl border-2 p-4 ${res.passed ? "border-emerald-500 bg-emerald-50" : "border-red-400 bg-red-50"}`} role="status" data-testid="quiz-result">
          <p className="text-3xl font-extrabold" data-testid="quiz-score">{res.pct}%</p>
          <p className="font-bold">{res.passed ? "¡Aprobado!" : `No aprobado (mínimo ${res.passPct}%)`} — {res.correct}/{res.total} correctas · intento nº {res.attempts}</p>
          {res.pointsGained?.map((p: any, i: number) => (<p key={i} className="text-sm font-semibold text-emerald-800">+{p.points} puntos · {p.label}</p>))}
          {res.newBadges?.length > 0 && <p className="text-sm font-semibold">🏅 Nueva insignia: {res.newBadges.join(", ")}</p>}
          {res.lessonCompleted && <p className="text-sm font-bold text-emerald-800">✅ Lección completada.</p>}
          {res.review?.length > 0 && (
            <div className="mt-2 text-sm"><b>Recomendación de repaso:</b>
              <ul className="list-disc pl-5">{res.review.map((r: any, i: number) => (<li key={i}>{r.lessonId ? <Link className="underline" href={`/campus/leccion/${r.lessonId}`}>{r.lessonTitle ?? r.topic}</Link> : r.topic} <span className="text-slate-500">(tema: {r.topic})</span></li>))}</ul></div>)}
          <button className="btn btn-dark mt-3" onClick={retry}>Repetir el examen</button>
        </div>
      )}
      <div className="space-y-4">
        {qs.map((q, i) => (
          <QuestionView key={q.id} q={q} index={i} value={answers[String(q.id)]} onChange={(v) => setAnswers((a) => ({ ...a, [String(q.id)]: v }))}
            result={res ? { correct: byId[String(q.id)]?.correct, expected: byId[String(q.id)]?.expected, explanation: byId[String(q.id)]?.explanation } : undefined} />
        ))}
      </div>
      {err && <p role="alert" className="mt-2 text-red-700">{err}</p>}
      {!res && <button className="btn btn-primary mt-4" onClick={submit} disabled={busy} data-testid="quiz-submit">{busy ? "Corrigiendo…" : "Corregir examen"}</button>}
      {attempts.length > 0 && (
        <div className="mt-6 rounded-lg bg-slate-50 p-3 text-sm"><b>Historial de intentos ({attempts.length})</b>
          <ul className="mt-1 space-y-0.5">{attempts.map((a) => (<li key={a.id}>{new Date(a.created_at).toLocaleString("es-ES")} — <b>{Number(a.score_pct)}%</b> {a.passed ? "✔ aprobado" : "✘ no aprobado"}</li>))}</ul></div>)}
    </section>
  );
}
