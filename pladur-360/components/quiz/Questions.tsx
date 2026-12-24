"use client";
import { ArrowDown, ArrowUp } from "lucide-react";
import { DiagramByKey } from "@/components/diagrams/Diagrams";

export interface PubQ { id: number | string; type: string; prompt: string; payload: any }
export interface QResult { correct: boolean; expected?: any; explanation?: string; given?: any }

/** Renderiza cualquier tipo de pregunta. `value` es la respuesta del alumno; `result` (tras corregir) activa el modo revisión. */
export function QuestionView({ q, index, value, onChange, result }: { q: PubQ; index: number; value: any; onChange: (v: any) => void; result?: QResult }) {
  const locked = !!result;
  const tone = result ? (result.correct ? "border-emerald-400 bg-emerald-50/40" : "border-red-300 bg-red-50/40") : "border-slate-200 bg-white";
  return (
    <fieldset className={`rounded-xl border p-4 ${tone}`} data-testid={`q-${q.id}`}>
      <legend className="sr-only">Pregunta {index + 1}</legend>
      <p className="font-bold"><span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#182B3A] text-xs text-white">{index + 1}</span>{q.prompt}</p>
      {q.payload?.diagram && <div className="mx-auto mt-3 max-w-xl"><DiagramByKey k={q.payload.diagram} /></div>}
      <div className="mt-3">
        {["single", "tf", "identify", "case"].includes(q.type) && (
          <div className="space-y-2">
            {q.payload.options.map((o: any) => {
              const sel = value?.id === o.id;
              const isCorrect = result && !result.correct && result.expected?.id === o.id;
              return (
                <label key={o.id} className={`flex cursor-pointer items-start gap-2 rounded-lg border p-2.5 ${sel ? "border-[#F29B38] bg-amber-50" : "border-slate-200"} ${isCorrect ? "ring-2 ring-emerald-500" : ""}`}>
                  <input type="radio" name={`q${q.id}`} className="mt-1 accent-[#F29B38]" checked={sel} disabled={locked} onChange={() => onChange({ id: o.id })} />
                  <span>{o.text}</span>
                </label>
              );
            })}
          </div>
        )}
        {q.type === "match" && (
          <div className="space-y-2">
            {q.payload.left.map((l: any) => (
              <div key={l.id} className="flex flex-col gap-1 sm:flex-row sm:items-center">
                <span className="font-semibold sm:w-1/3">{l.text}</span>
                <select aria-label={`Relacionar ${l.text}`} className="input sm:flex-1" disabled={locked} value={value?.pairs?.[l.id] ?? ""} onChange={(e) => onChange({ pairs: { ...(value?.pairs ?? {}), [l.id]: e.target.value } })}>
                  <option value="">— elige —</option>
                  {q.payload.right.map((r: any) => (<option key={r.id} value={r.id}>{r.text}</option>))}
                </select>
              </div>
            ))}
            {result && !result.correct && result.expected?.pairs && (
              <p className="text-sm text-slate-600">Correcto: {q.payload.left.map((l: any) => `${l.text} → ${q.payload.right.find((r: any) => r.id === result.expected.pairs[l.id])?.text}`).join(" · ")}</p>)}
          </div>
        )}
        {q.type === "order" && <OrderInput items={q.payload.items} value={value?.order} onChange={(order) => onChange({ order })} locked={locked} expected={result && !result.correct ? result.expected?.order : undefined} />}
        {q.type === "numeric" && (
          <div className="flex items-center gap-2">
            <input aria-label="Respuesta numérica" inputMode="decimal" className="input max-w-[160px]" disabled={locked} value={value?.value ?? ""} onChange={(e) => onChange({ value: e.target.value.replace(",", ".") })} />
            <span className="text-slate-600">{q.payload.unit}</span>
            {result && !result.correct && <span className="text-sm text-slate-600">Correcto: {String(result.expected?.value).replace(".", ",")} {q.payload.unit}</span>}
          </div>
        )}
        {q.type === "label" && <LabelInput q={q} value={value} onChange={onChange} locked={locked} />}
      </div>
      {result && (
        <p className={`mt-3 rounded-lg p-2 text-sm ${result.correct ? "bg-emerald-100 text-emerald-900" : "bg-red-100 text-red-900"}`} role="status">
          <b>{result.correct ? "✔ Correcto. " : "✘ Incorrecto. "}</b>{result.explanation}
        </p>
      )}
    </fieldset>
  );
}

function OrderInput({ items, value, onChange, locked, expected }: { items: Array<{ id: string; text: string }>; value?: string[]; onChange: (o: string[]) => void; locked: boolean; expected?: string[] }) {
  const order = value && value.length === items.length ? value : items.map((i) => i.id);
  const move = (i: number, d: number) => { const n = [...order]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; onChange(n); };
  const text = (id: string) => items.find((x) => x.id === id)?.text;
  return (
    <div>
      <ol className="space-y-1.5">
        {order.map((id, i) => (
          <li key={id} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-xs font-bold">{i + 1}</span>
            <span className="flex-1">{text(id)}</span>
            <button type="button" aria-label={`Subir: ${text(id)}`} className="btn-icon h-8 w-8" disabled={locked || i === 0} onClick={() => move(i, -1)}><ArrowUp size={16} /></button>
            <button type="button" aria-label={`Bajar: ${text(id)}`} className="btn-icon h-8 w-8" disabled={locked || i === order.length - 1} onClick={() => move(i, 1)}><ArrowDown size={16} /></button>
          </li>
        ))}
      </ol>
      {!value && !locked && <button type="button" className="mt-1 text-xs underline" onClick={() => onChange(order)}>Confirmar este orden inicial</button>}
      {expected && <p className="mt-2 text-sm text-slate-600">Orden correcto: {expected.map((id, i) => `${i + 1}. ${text(id)}`).join(" → ")}</p>}
    </div>
  );
}

function LabelInput({ q, value, onChange, locked }: { q: PubQ; value: any; onChange: (v: any) => void; locked: boolean }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <DiagramByKey k={q.payload.diagram} />
      <div className="space-y-2">
        {q.payload.hotspots.map((h: any) => (
          <div key={h.id} className="flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F29B38] font-extrabold text-[#182B3A]">{h.n}</span>
            <select aria-label={`Componente número ${h.n}`} className="input" disabled={locked} value={value?.map?.[h.id] ?? ""} onChange={(e) => onChange({ map: { ...(value?.map ?? {}), [h.id]: e.target.value } })}>
              <option value="">— elige —</option>
              {q.payload.options.map((o: any) => (<option key={o.id} value={o.id}>{o.text}</option>))}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}

/** ¿Está la pregunta contestada? (para no enviar el test a medias sin avisar) */
export function isAnswered(q: PubQ, v: any): boolean {
  if (!v) return false;
  if (["single", "tf", "identify", "case"].includes(q.type)) return !!v.id;
  if (q.type === "match") return q.payload.left.every((l: any) => v.pairs?.[l.id]);
  if (q.type === "order") return Array.isArray(v.order);
  if (q.type === "numeric") return v.value !== undefined && v.value !== "";
  if (q.type === "label") return q.payload.hotspots.every((h: any) => v.map?.[h.id]);
  return false;
}
