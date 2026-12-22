"use client";
import { useEffect, useState } from "react";
import { call } from "@/lib/client";
import { QuestionInput, initialValue, isAnswered } from "./QuestionInput";

type Q = { id: number; position: number; type: any; prompt: string; data: any };
type Result = { correct: number; total: number; score: number; passed: boolean; passScore: number; details: { id: number; ok: boolean; prompt: string; correctAnswer: string; explanation: string }[] };

export function ExamRunner({ lessonId, best }: { lessonId: number; best: number | null }) {
  const [qs, setQs] = useState<Q[] | null>(null);
  const [ans, setAns] = useState<Record<number, any>>({});
  const [res, setRes] = useState<Result | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setRes(null);
    const r = await call<{ questions: Q[] }>(`/api/lessons/${lessonId}/exam`, "GET");
    if (!r.ok) { setErr(r.data.error ?? "No se pudo cargar el examen"); return; }
    setQs(r.data.questions);
    setAns(Object.fromEntries(r.data.questions.map((q) => [q.id, initialValue(q.type, q.data)])));
  };
  useEffect(() => { load(); }, []); // eslint-disable-line

  if (err) return <p role="alert" className="text-coral">{err}</p>;
  if (!qs) return <p className="text-ink2">Cargando examen…</p>;
  const ready = qs.every((q) => isAnswered(q.type, ans[q.id]));

  async function submit() {
    setBusy(true); setErr("");
    const r = await call<Result>(`/api/lessons/${lessonId}/exam`, "POST", { answers: ans });
    setBusy(false);
    if (r.ok) { setRes(r.data as Result); window.scrollTo({ top: 0, behavior: "smooth" }); } else setErr(r.data.error ?? "No se pudo enviar el examen");
  }

  if (res) {
    return (
      <div data-testid="exam-result">
        <div className={`panel vf p-6 text-center ${res.passed ? "" : ""}`} style={{ ["--c" as any]: res.passed ? "#3ddc97" : "#ff3d5a" }}>
          <p className="text-ink2">Tu nota</p>
          <p className="font-display text-6xl" style={{ color: res.passed ? "var(--color-ok)" : "var(--color-coral)" }}><span data-testid="exam-score">{res.score.toLocaleString("es-ES", { minimumFractionDigits: 1 })}</span><span className="text-2xl text-ink2"> / 10</span></p>
          <p className="mt-1" data-testid="exam-verdict">{res.passed ? `¡Aprobado! (${res.correct} de ${res.total} aciertos)` : `Aún no llegas al ${res.passScore} (${res.correct} de ${res.total}). Repasa las explicaciones e inténtalo de nuevo.`}</p>
          <button className="btn btn-primary mt-4" onClick={load}>Repetir examen</button>
        </div>
        <ol className="mt-6 space-y-3">
          {res.details.map((d, i) => (
            <li key={d.id} className={`panel p-4 ${d.ok ? "border-ok/60" : "border-coral/60"}`}>
              <p className="font-semibold"><span className={d.ok ? "text-ok" : "text-coral"}>{d.ok ? "✓ Correcta" : "✗ Incorrecta"}</span> · {i + 1}. {d.prompt}</p>
              {!d.ok && <p className="mt-1 text-sm"><b>Respuesta correcta:</b> {d.correctAnswer}</p>}
              <p className="mt-1 text-sm text-ink2">{d.explanation}</p>
            </li>
          ))}
        </ol>
      </div>
    );
  }
  return (
    <div>
      {best !== null && <p className="mb-4 text-sm text-ink2">Tu mejor nota hasta ahora: <b className="text-cyan">{best.toLocaleString("es-ES", { minimumFractionDigits: 1 })}</b>. Se aprueba con 7 o más.</p>}
      <ol className="space-y-6">
        {qs.map((q, i) => (
          <li key={q.id} className="panel p-4 sm:p-5">
            <p className="mb-3 font-semibold"><span className="mr-2 font-display text-cyan">{String(i + 1).padStart(2, "0")}</span>{q.prompt}</p>
            <QuestionInput name={`q${q.id}`} type={q.type} data={q.data} value={ans[q.id]} onChange={(v) => setAns({ ...ans, [q.id]: v })} />
          </li>
        ))}
      </ol>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button className="btn btn-primary" onClick={submit} disabled={!ready || busy} data-testid="exam-submit">{busy ? "Corrigiendo…" : "Entregar examen"}</button>
        {!ready && <span className="text-sm text-ink2">Responde las {qs.length} preguntas para entregar.</span>}
      </div>
    </div>
  );
}
