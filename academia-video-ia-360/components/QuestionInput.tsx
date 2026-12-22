"use client";
import type { QType } from "@/lib/grading";

export function initialValue(type: QType, data: any): unknown {
  if (type === "match") return Array(data.left.length).fill(-1);
  if (type === "order") return [...data.items];
  return type === "number" ? "" : null;
}
export function isAnswered(type: QType, v: unknown) {
  if (type === "match") return Array.isArray(v) && v.every((x) => x >= 0);
  if (type === "order") return true;
  if (type === "number") return typeof v === "string" && v.trim() !== "";
  return v !== null && v !== undefined;
}

export function QuestionInput({ name, type, data, value, onChange, disabled, pairResult }: { name: string; type: QType; data: any; value: any; onChange: (v: any) => void; disabled?: boolean; pairResult?: boolean[] }) {
  if (type === "mcq" || type === "case") {
    return (
      <div>
        {data.scenario && <p className="mb-3 border-l-2 border-cyan bg-panel2 p-3 text-sm">{data.scenario}</p>}
        <div role="radiogroup" className="grid gap-2">
          {data.options.map((o: string, i: number) => (
            <label key={i} className={`flex cursor-pointer items-start gap-3 border p-3 transition ${value === i ? "border-cyan bg-cyan/10" : "border-line hover:border-ink2"}`}>
              <input type="radio" name={name} className="mt-1" checked={value === i} disabled={disabled} onChange={() => onChange(i)} />
              <span>{o}</span>
            </label>
          ))}
        </div>
      </div>
    );
  }
  if (type === "tf") {
    return (
      <div role="radiogroup" className="grid max-w-md grid-cols-2 gap-2">
        {[true, false].map((b) => (
          <label key={String(b)} className={`flex cursor-pointer items-center justify-center gap-2 border p-3 font-display ${value === b ? "border-cyan bg-cyan/10 text-cyan" : "border-line hover:border-ink2"}`}>
            <input type="radio" name={name} className="sr-only" checked={value === b} disabled={disabled} onChange={() => onChange(b)} />
            {b ? "Verdadero" : "Falso"}
          </label>
        ))}
      </div>
    );
  }
  if (type === "number") {
    return (
      <div className="flex max-w-sm items-center gap-3">
        <input className="field" inputMode="decimal" aria-label="Tu respuesta" value={value ?? ""} disabled={disabled} onChange={(e) => onChange(e.target.value.replace(/[^\d.,-]/g, ""))} placeholder="Escribe un número" />
        {data.unit && <span className="text-ink2">{data.unit}</span>}
      </div>
    );
  }
  if (type === "match") {
    return (
      <ul className="grid gap-2">
        {data.left.map((l: string, i: number) => (
          <li key={i} className="grid items-center gap-2 sm:grid-cols-[1fr_14rem]">
            <span className={`border p-3 text-sm ${pairResult ? (pairResult[i] ? "border-ok bg-ok/10" : "border-coral bg-coral/10") : "border-line"}`}>{l}</span>
            <select className="field" aria-label={`Elemento de: ${l}`} value={value[i] ?? -1} disabled={disabled} onChange={(e) => { const n = [...value]; n[i] = Number(e.target.value); onChange(n); }}>
              <option value={-1}>— elige —</option>
              {data.right.map((r: string, j: number) => <option key={j} value={j}>{r}</option>)}
            </select>
          </li>
        ))}
      </ul>
    );
  }
  // order
  const move = (i: number, d: number) => { const a = [...value]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; onChange(a); };
  return (
    <div>
      <p className="mb-2 text-sm text-ink2">Usa las flechas para colocar cada paso en su sitio.</p>
      <ol className="grid gap-2">
        {value.map((it: string, i: number) => (
          <li key={it} className="flex items-center gap-2 border border-line bg-panel2 p-2">
            <span className="w-6 text-center font-display text-cyan">{i + 1}</span>
            <span className="flex-1 text-sm sm:text-base">{it}</span>
            <button type="button" className="btn btn-sm" disabled={disabled || i === 0} onClick={() => move(i, -1)} aria-label={`Subir: ${it}`}>↑</button>
            <button type="button" className="btn btn-sm" disabled={disabled || i === value.length - 1} onClick={() => move(i, 1)} aria-label={`Bajar: ${it}`}>↓</button>
          </li>
        ))}
      </ol>
    </div>
  );
}
