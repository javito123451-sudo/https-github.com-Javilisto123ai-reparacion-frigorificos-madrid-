"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { call } from "./api";

const TYPES = [["h", "Título"], ["p", "Párrafo"], ["ul", "Lista"], ["note", "Nota"], ["warn", "Aviso de seguridad"], ["verify", "Nota de revisión"], ["diagram", "Diagrama"]] as const;
const QTYPES = ["single", "tf", "match", "order", "numeric", "identify", "case"];

export default function LessonEditor({ lesson, assets, lessonQuestions, finalQuestions, isAdmin }: { lesson: any; assets: any[]; lessonQuestions: any[]; finalQuestions: any[]; isAdmin: boolean }) {
  const r = useRouter();
  const [title, setTitle] = useState<string>(lesson.title);
  const [dur, setDur] = useState<string>(String(lesson.duration_min ?? ""));
  const [obj, setObj] = useState<string>((lesson.objectives as string[]).join("\n"));
  const [blocks, setBlocks] = useState<any[]>(lesson.content);
  const [gloss, setGloss] = useState<string>((lesson.glossary as any[]).map((g) => `${g.term} | ${g.def}`).join("\n"));
  const [published, setPublished] = useState<boolean>(lesson.published);
  const [review, setReview] = useState<string>(lesson.review_status);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);

  const upd = (i: number, patch: any) => setBlocks(blocks.map((b, j) => (j === i ? { ...b, ...patch } : b)));
  const move = (i: number, d: number) => { const n = [...blocks]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; setBlocks(n); };
  const addBlock = (t: string) => setBlocks([...blocks, t === "ul" ? { t, items: [""] } : t === "diagram" ? { t, key: "seccion-tabique", caption: "" } : { t, text: "" }]);

  async function save() {
    const res = await call("PATCH", `/api/admin/lessons/${lesson.id}`, {
      title, duration_min: dur ? Number(dur) : null, objectives: obj.split("\n").map((s) => s.trim()).filter(Boolean), content: blocks,
      glossary: gloss.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => { const [term, ...rest] = l.split("|"); return { term: term.trim(), def: rest.join("|").trim() }; }),
      published, ...(isAdmin ? { review_status: review } : {}),
    });
    setMsg({ ok: res.ok, t: res.ok ? "Lección guardada." : res.data.error }); if (res.ok) r.refresh();
  }

  async function upload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget); f.set("lessonId", String(lesson.id));
    const x = await fetch("/api/admin/assets", { method: "POST", body: f }); const j = await x.json();
    setMsg({ ok: x.ok, t: x.ok ? "Archivo subido." : j.error }); if (x.ok) { (e.target as HTMLFormElement).reset(); r.refresh(); }
  }

  return (
    <div className="space-y-6">
      <section className="card space-y-3">
        <div className="grid gap-3 md:grid-cols-[1fr_120px]"><div><label className="label">Título</label><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} data-testid="ed-title" /></div>
          <div><label className="label">Minutos</label><input className="input" value={dur} onChange={(e) => setDur(e.target.value)} inputMode="numeric" /></div></div>
        <div><label className="label">Objetivos (uno por línea)</label><textarea className="input" rows={4} value={obj} onChange={(e) => setObj(e.target.value)} /></div>
        <div><label className="label">Glosario (término | definición)</label><textarea className="input" rows={5} value={gloss} onChange={(e) => setGloss(e.target.value)} /></div>
        <div className="flex flex-wrap gap-4 text-sm font-semibold">
          <label><input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} data-testid="ed-published" /> Publicada (visible para alumnos)</label>
          <label className={isAdmin ? "" : "opacity-50"}>Revisión técnica: <select disabled={!isAdmin} value={review} onChange={(e) => setReview(e.target.value)} className="input inline-block w-auto"><option value="pendiente_revision">pendiente de revisión</option><option value="revisada">revisada por profesional</option></select></label>
        </div>
      </section>
      <section className="card space-y-3"><h2 className="text-xl font-extrabold">Contenido (bloques)</h2>
        {blocks.map((b, i) => (<div key={i} className="rounded-lg border border-slate-200 p-2"><div className="mb-1 flex items-center gap-2"><span className="badge bg-slate-200">{TYPES.find((t) => t[0] === b.t)?.[1]}</span><span className="flex-1" />
          <button className="btn-icon h-8 w-8" aria-label="Subir" onClick={() => move(i, -1)}><ArrowUp size={14} /></button><button className="btn-icon h-8 w-8" aria-label="Bajar" onClick={() => move(i, 1)}><ArrowDown size={14} /></button><button className="btn-icon h-8 w-8" aria-label="Eliminar bloque" onClick={() => setBlocks(blocks.filter((_, j) => j !== i))}><Trash2 size={14} /></button></div>
          {b.t === "ul" ? <textarea className="input" rows={4} value={b.items.join("\n")} onChange={(e) => upd(i, { items: e.target.value.split("\n") })} aria-label="Elementos de la lista (uno por línea)" />
            : b.t === "diagram" ? (<div className="grid gap-2 md:grid-cols-2"><select className="input" value={b.key} onChange={(e) => upd(i, { key: e.target.value })}>{["seccion-tabique", "tres-familias", "alzado-estructura", "componentes"].map((k) => (<option key={k}>{k}</option>))}</select><input className="input" value={b.caption} onChange={(e) => upd(i, { caption: e.target.value })} placeholder="Pie de figura" /></div>)
              : <textarea className="input" rows={b.t === "h" ? 1 : 3} value={b.text} onChange={(e) => upd(i, { text: e.target.value })} data-testid={`block-${i}`} aria-label={`Bloque ${i + 1}`} />}</div>))}
        <div className="flex flex-wrap gap-1.5">{TYPES.map(([t, l]) => (<button key={t} className="btn btn-ghost py-1 text-sm" onClick={() => addBlock(t)}><Plus size={14} />{l}</button>))}</div>
      </section>
      <div className="sticky bottom-2 flex items-center gap-3 rounded-xl bg-white/95 p-3 shadow ring-1 ring-slate-200"><button className="btn btn-primary" onClick={save} data-testid="ed-save">Guardar lección</button>
        {msg && <p role="status" data-testid="ed-msg" className={`text-sm font-semibold ${msg.ok ? "text-emerald-700" : "text-red-700"}`}>{msg.t}</p>}</div>

      <section className="card"><h2 className="text-xl font-extrabold">Archivos de la lección (PDF, PPTX, vídeo)</h2>
        <ul className="mt-2 divide-y">{assets.map((a) => (<li key={a.id} className="flex items-center justify-between py-1.5 text-sm"><span><b className="uppercase">{a.kind}</b> · {a.title} <span className="text-slate-500">({a.filename}, {(Number(a.size_bytes) / 1024).toFixed(0)} KB)</span></span>
          <button className="btn btn-ghost py-1 text-red-700" onClick={async () => { if (confirm("¿Eliminar el archivo?")) { await call("DELETE", `/api/admin/assets/${a.id}`); r.refresh(); } }}>Eliminar</button></li>))}</ul>
        <form onSubmit={upload} className="mt-3 flex flex-wrap items-end gap-2"><div><label className="label">Título</label><input name="title" className="input" required minLength={2} /></div><div><label className="label">Archivo</label><input name="file" type="file" accept=".pdf,.pptx,.mp4,.webm" required /></div><button className="btn btn-dark">Subir</button></form></section>

      <QuestionList title="Examen de la lección" qs={lessonQuestions} scope="lesson" lessonId={lesson.id} moduleId={lesson.module_id} />
      <QuestionList title="Examen final del módulo" qs={finalQuestions} scope="module_final" moduleId={lesson.module_id} />
    </div>
  );
}

function QuestionList({ title, qs, scope, lessonId, moduleId }: { title: string; qs: any[]; scope: "lesson" | "module_final"; lessonId?: number; moduleId: number }) {
  const r = useRouter(); const [open, setOpen] = useState<number | "new" | null>(null); const [msg, setMsg] = useState<string | null>(null);
  async function save(e: React.FormEvent<HTMLFormElement>, id: number | "new") {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget).entries()) as any;
    let payload, answer; try { payload = JSON.parse(f.payload); answer = JSON.parse(f.answer); } catch { setMsg("payload/answer: JSON no válido"); return; }
    const body = { type: f.type, prompt: f.prompt, payload, answer, explanation: f.explanation, review_topic: f.topic || null, points: Number(f.points || 1) };
    const res = id === "new" ? await call("POST", "/api/admin/questions", { ...body, scope, lesson_id: lessonId, module_id: moduleId }) : await call("PATCH", `/api/admin/questions/${id}`, body);
    setMsg(res.ok ? "Pregunta guardada." : res.data.error); if (res.ok) { setOpen(null); r.refresh(); }
  }
  const form = (q: any | null, id: number | "new") => (
    <form onSubmit={(e) => save(e, id)} className="mt-2 space-y-2 rounded-lg bg-slate-50 p-3">
      <div className="grid gap-2 md:grid-cols-[160px_1fr_90px]"><select name="type" defaultValue={q?.type ?? "single"} className="input">{QTYPES.map((t) => (<option key={t}>{t}</option>))}</select><input name="prompt" defaultValue={q?.prompt ?? ""} className="input" placeholder="Enunciado" required /><input name="points" defaultValue={q?.points ?? 1} className="input" inputMode="numeric" /></div>
      <textarea name="payload" rows={4} className="input font-mono text-xs" defaultValue={JSON.stringify(q?.payload ?? { options: [{ id: "a", text: "" }, { id: "b", text: "" }] }, null, 1)} aria-label="Payload JSON (visible al alumno)" />
      <textarea name="answer" rows={2} className="input font-mono text-xs" defaultValue={JSON.stringify(q?.answer ?? { id: "a" })} aria-label="Respuesta correcta JSON (privada)" />
      <div className="grid gap-2 md:grid-cols-[1fr_200px]"><input name="explanation" defaultValue={q?.explanation ?? ""} className="input" placeholder="Explicación de la respuesta" /><input name="topic" defaultValue={q?.review_topic ?? ""} className="input" placeholder="Tema de repaso" /></div>
      <button className="btn btn-dark py-1.5">Guardar pregunta</button></form>);
  return (
    <section className="card"><h2 className="text-xl font-extrabold">{title} ({qs.length})</h2>
      {msg && <p role="status" className="text-sm font-semibold">{msg}</p>}
      <ul className="mt-2 divide-y">{qs.map((q) => (<li key={q.id} className="py-2"><div className="flex items-center gap-2"><span className="badge bg-slate-200">{q.type}</span><span className="flex-1 text-sm">{q.prompt}</span>
        <button className="btn btn-ghost py-1" onClick={() => setOpen(open === q.id ? null : q.id)}>Editar</button><button className="btn btn-ghost py-1 text-red-700" onClick={async () => { if (confirm("¿Eliminar la pregunta?")) { await call("DELETE", `/api/admin/questions/${q.id}`); r.refresh(); } }}>Eliminar</button></div>{open === q.id && form(q, q.id)}</li>))}</ul>
      <button className="btn btn-ghost mt-2 py-1" onClick={() => setOpen(open === "new" ? null : "new")}><Plus size={14} />Nueva pregunta</button>{open === "new" && form(null, "new")}</section>);
}
