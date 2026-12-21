"use client";
import { useState, useTransition } from "react";
import { submitChallengeAction } from "@/app/actions/learning";
import { Icon } from "@/components/Icon";

export function Challenge({ id, title, text, done, getPayload, answerUnit }: { id: string; title: string; text: string; done: boolean; getPayload?: () => unknown; answerUnit?: string }) {
  const [ok, setOk] = useState(done);
  const [msg, setMsg] = useState("");
  const [ans, setAns] = useState("");
  const [p, start] = useTransition();
  const run = () => start(async () => {
    const payload = answerUnit ? { answer: ans.replace(",", ".") } : getPayload?.();
    const r = await submitChallengeAction(id, payload);
    setMsg(r.message + (r.xp ? ` +${r.xp} XP` : "")); if (r.ok) setOk(true);
  });
  return (
    <div className={`rounded-xl border p-4 ${ok ? "border-ok/40 bg-green-50" : "border-gold bg-gold-100"}`}>
      <div className="flex items-center gap-2 font-bold text-navy"><Icon name={ok ? "check" : "trophy"} size={18} className={ok ? "text-ok" : "text-gold-700"} />Reto: {title}{ok && <span className="chip !bg-green-100 !text-ok">Completado</span>}</div>
      <p className="mt-1 text-sm text-navy">{text}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {answerUnit && <><input aria-label={`Respuesta del reto en ${answerUnit}`} inputMode="decimal" className="input !w-32" value={ans} onChange={(e) => setAns(e.target.value)} placeholder="0,00" /><span className="text-sm font-semibold text-navy">{answerUnit}</span></>}
        <button className="btn-primary" onClick={run} disabled={p || (!!answerUnit && !ans)}>{p ? "Comprobando…" : "Comprobar reto"}</button>
      </div>
      {msg && <p role="status" className={`mt-2 text-sm font-medium ${ok ? "text-ok" : "text-bad"}`}>{msg}</p>}
    </div>
  );
}
