"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { submitQuizAction } from "@/app/actions/learning";
import { Icon } from "@/components/Icon";
import { Symbol, NAMES } from "@/components/lab/Symbols";
import { TYPE_LABEL } from "@/evaluaciones/schemas";
import type { SubmitOutcome } from "@/lib/quiz";

interface PQ { id: number; type: keyof typeof TYPE_LABEL; prompt: string; points: number; data: any }
type Ans = number | boolean | string | number[] | undefined;

export function QuizRunner({ quizId, kind, passPercent, questions, attemptsLeft, maxAttempts, lessonHref, nextHref, preview }: {
  quizId: number; kind: string; passPercent: number; questions: PQ[]; attemptsLeft: number | null; maxAttempts: number; lessonHref?: string; nextHref?: string | null; preview: boolean;
}) {
  const [answers, setAnswers] = useState<Record<string, Ans>>({});
  const [out, setOut] = useState<SubmitOutcome | null>(null);
  const [left, setLeft] = useState(attemptsLeft);
  const [pending, start] = useTransition();
  const set = (id: number, v: Ans) => setAnswers((a) => ({ ...a, [id]: v }));
  const answered = questions.filter((q) => answers[q.id] !== undefined && !(Array.isArray(answers[q.id]) && (answers[q.id] as number[]).every((x) => x < 0)) && answers[q.id] !== "").length;

  const submit = () => start(async () => {
    const r = await submitQuizAction(quizId, answers);
    setOut(r);
    if (r.ok && !r.preview) setLeft(r.attemptsLeft);
    if (typeof window !== "undefined") window.scrollTo({ top: document.getElementById("resultado")?.offsetTop ?? 0, behavior: "smooth" });
  });
  const retry = () => { setAnswers({}); setOut(null); };

  if (left === 0 && !out) return <div role="alert" className="card border-bad/30 text-bad">Has agotado los {maxAttempts} intentos de este cuestionario. Consulta tu historial de resultados.</div>;

  if (out) {
    if (!out.ok) return <div role="alert" className="card border-bad/30 text-bad">{out.error} <button className="btn-ghost ml-2" onClick={retry}>Volver</button></div>;
    const r = out.result;
    return (
      <div id="resultado" aria-live="polite" className="space-y-5">
        <div className={`card ${r.passed ? "border-ok/40 bg-green-50" : "border-bad/30 bg-red-50"}`}>
          <div className="flex flex-wrap items-center gap-4">
            <div className={`flex h-20 w-20 items-center justify-center rounded-full text-2xl font-extrabold text-white ${r.passed ? "bg-ok" : "bg-bad"}`}>{Math.round(r.percent)}%</div>
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-extrabold text-navy">{r.passed ? "¡Superado!" : "Todavía no alcanzas la nota mínima"}</h2>
              <p className="text-sm text-slate">Puntuación: <strong>{r.score} / {r.maxScore}</strong> · Mínimo para aprobar: {passPercent} % {out.preview && "· (vista previa: no se registra)"}</p>
              {!out.preview && <p className="text-sm text-slate">Mejor nota: {Math.round(out.bestPercent)} % · {out.xpGained > 0 && <strong className="text-gold-700">+{out.xpGained} XP</strong>}{out.lessonCompleted && <strong className="ml-2 text-ok">· ¡Lección completada!</strong>}</p>}
            </div>
          </div>
          {r.review.length > 0 && <div className="mt-4 rounded-lg bg-white p-3 text-sm"><strong className="text-navy">Recomendación de repaso:</strong> {r.review.join(" · ")}. {lessonHref && <Link className="underline" href={lessonHref + "#apuntes"}>Repasar los apuntes</Link>}</div>}
        </div>
        <ol className="space-y-3">
          {r.results.map((x, n) => {
            const q = questions.find((k) => k.id === x.questionId)!;
            return (
              <li key={x.questionId} className="card">
                <div className="flex items-start gap-3">
                  <span className={`mt-0.5 rounded-full p-1 text-white ${x.correct ? "bg-ok" : x.earned > 0 ? "bg-gold-700" : "bg-bad"}`}><Icon name={x.correct ? "check" : "x"} size={14} /></span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold uppercase tracking-wide text-slate">Pregunta {n + 1} · {TYPE_LABEL[x.type]} · {x.earned}/{x.max} pt</div>
                    <div className="font-semibold text-navy">{q.prompt}</div>
                    <dl className="mt-2 grid gap-1 text-sm sm:grid-cols-[8rem_1fr]">
                      <dt className="text-slate">Tu respuesta</dt><dd>{x.given}</dd>
                      {!x.correct && <><dt className="text-slate">Correcta</dt><dd className="font-medium text-ok">{x.expected}</dd></>}
                    </dl>
                    {x.explanation && <p className="mt-2 rounded-lg bg-navy-50 p-3 text-sm text-navy"><strong>Explicación:</strong> {x.explanation}</p>}
                  </div>
                </div>
              </li>);
          })}
        </ol>
        <div className="flex flex-wrap gap-2">
          {(out.preview || out.attemptsLeft === null || out.attemptsLeft > 0) && !r.passed && <button className="btn-primary" onClick={retry}>Reintentar{out.attemptsLeft !== null && !out.preview ? ` (${out.attemptsLeft} restantes)` : ""}</button>}
          {kind === "activity" && r.passed && <button className="btn-ghost" onClick={retry}>Repetir la actividad</button>}
          {lessonHref && <Link className="btn-ghost" href={lessonHref}>Volver a la lección</Link>}
          {r.passed && nextHref && <Link className="btn-gold" href={nextHref}>Siguiente</Link>}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="space-y-4" aria-label="Cuestionario">
      {questions.map((q, n) => (
        <fieldset key={q.id} className="card">
          <legend className="sr-only">Pregunta {n + 1}</legend>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate">Pregunta {n + 1} de {questions.length} · {TYPE_LABEL[q.type]} · {q.points} pt</div>
          <div className="mb-3 mt-1 font-semibold text-navy">{q.type === "case" ? "Caso práctico" : q.prompt}</div>
          <QuestionInput q={q} value={answers[q.id]} onChange={(v) => set(q.id, v)} />
        </fieldset>
      ))}
      <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-navy/15 bg-white/95 p-3 shadow-lg backdrop-blur">
        <span className="text-sm text-slate">{answered} de {questions.length} respondidas{left !== null && ` · intentos restantes: ${left}`}{preview && " · vista previa"}</span>
        <button className="btn-primary" disabled={pending || answered === 0}>{pending ? "Corrigiendo…" : "Entregar y corregir"}</button>
      </div>
    </form>
  );
}

function QuestionInput({ q, value, onChange }: { q: PQ; value: Ans; onChange: (v: Ans) => void }) {
  const d = q.data;
  const radio = (opts: string[]) => (
    <div className="space-y-2" role="radiogroup">
      {opts.map((o, k) => (
        <label key={k} className="flex cursor-pointer items-start gap-3 rounded-lg border border-navy/15 p-3 text-sm hover:bg-navy-50 has-[:checked]:border-navy has-[:checked]:bg-navy-50">
          <input type="radio" name={`q${q.id}`} className="mt-0.5" checked={value === k} onChange={() => onChange(k)} /><span>{o}</span>
        </label>))}
    </div>);
  switch (q.type) {
    case "mcq": return radio(d.options);
    case "case": return <><p className="mb-3 rounded-lg bg-gold-100 p-3 text-sm text-navy">{d.scenario}</p>{radio(d.options)}</>;
    case "tf": return (
      <div className="flex gap-3" role="radiogroup">{[["Verdadero", true], ["Falso", false]].map(([l, v]) => (
        <label key={String(l)} className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-navy/15 p-3 font-semibold text-navy hover:bg-navy-50 has-[:checked]:border-navy has-[:checked]:bg-navy-50">
          <input type="radio" name={`q${q.id}`} checked={value === v} onChange={() => onChange(v as boolean)} />{l as string}</label>))}</div>);
    case "match": case "identify": {
      const left: { label: string; icon?: string }[] = q.type === "match" ? d.left.map((l: string) => ({ label: l })) : d.items.map((it: any) => ({ label: it.label ?? NAMES[it.icon] ?? it.icon, icon: it.icon }));
      const opts: string[] = q.type === "match" ? d.right : d.options;
      const cur = (Array.isArray(value) ? value : left.map(() => -1)) as number[];
      return (
        <div className="space-y-2">
          {left.map((l, k) => (
            <div key={k} className="flex flex-wrap items-center gap-3 rounded-lg border border-navy/10 p-2">
              {l.icon ? <Symbol kind={l.icon} size={54} /> : <span className="min-w-0 flex-1 text-sm font-medium text-navy">{l.label}</span>}
              <select aria-label={`Respuesta para ${l.icon ? NAMES[l.icon] : l.label}`} className="input !w-full sm:!w-64" value={cur[k]} onChange={(e) => { const n = [...cur]; n[k] = Number(e.target.value); onChange(n); }}>
                <option value={-1}>— elige —</option>{opts.map((o, j) => <option key={j} value={j}>{o}</option>)}
              </select>
            </div>))}
        </div>);
    }
    case "order": {
      const order = (Array.isArray(value) ? value : d.items.map((_: string, k: number) => k)) as number[];
      const mv = (a: number, b: number) => { if (b < 0 || b >= order.length) return; const n = [...order]; [n[a], n[b]] = [n[b], n[a]]; onChange(n); };
      return (
        <div>
          <p className="mb-2 text-xs text-slate">Usa las flechas para colocar los pasos en el orden correcto{!Array.isArray(value) && " (aún no has modificado el orden)"}.</p>
          <ol className="space-y-2">{order.map((it, pos) => (
            <li key={it} className="flex items-center gap-2 rounded-lg border border-navy/15 bg-white p-2 text-sm">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">{pos + 1}</span><span className="flex-1">{d.items[it]}</span>
              <button type="button" className="btn-ghost !px-2 !py-1" onClick={() => mv(pos, pos - 1)} aria-label="Subir"><Icon name="arrow" className="-rotate-90" size={14} /></button>
              <button type="button" className="btn-ghost !px-2 !py-1" onClick={() => mv(pos, pos + 1)} aria-label="Bajar"><Icon name="arrow" className="rotate-90" size={14} /></button>
            </li>))}</ol>
        </div>);
    }
    case "calc": return (
      <div className="flex flex-wrap items-center gap-2">
        <input inputMode="decimal" className="input !w-40" aria-label="Respuesta numérica" placeholder="0,00" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />
        <span className="font-semibold text-navy">{d.unit}</span>{d.hint && <span className="text-xs text-slate">{d.hint}</span>}
      </div>);
    case "fill": {
      const cur = (Array.isArray(value) ? value : d.blanks.map(() => -1)) as number[];
      const parts = (d.text as string).split(/(\{\d+\})/);
      return (
        <p className="leading-10 text-sm">{parts.map((p, k) => {
          const m = /^\{(\d+)\}$/.exec(p);
          if (!m) return <span key={k}>{p}</span>;
          const b = Number(m[1]);
          return <select key={k} aria-label={`Hueco ${b + 1}`} className="input mx-1 !inline-block !w-auto !py-1" value={cur[b]} onChange={(e) => { const n = [...cur]; n[b] = Number(e.target.value); onChange(n); }}><option value={-1}>— elige —</option>{d.blanks[b].options.map((o: string, j: number) => <option key={j} value={j}>{o}</option>)}</select>;
        })}</p>);
    }
  }
  return null;
}
