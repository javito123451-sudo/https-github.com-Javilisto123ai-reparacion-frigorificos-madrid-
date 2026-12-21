"use client";
import { useActionState, useState } from "react";
import { saveCourseAction, saveLessonAction, uploadVideoAction, uploadResourceAction, saveQuizAction, saveQuestionAction, createStaffAction, hotmartTestEventAction } from "@/app/actions/admin";
import type { FormState } from "@/app/actions/auth";
import { QUESTION_TYPES, TYPE_LABEL } from "@/evaluaciones/schemas";

const init: FormState = {};
const Msg = ({ s }: { s: FormState }) => (<>{s.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-bad">{s.error}</p>}{s.ok && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-ok">{s.ok}</p>}</>);

export function CourseForm({ c }: { c?: any }) {
  const [s, a, p] = useActionState(saveCourseAction, init);
  return (
    <form action={a} className="card space-y-3">
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className="label" htmlFor="title">Título</label><input id="title" name="title" required defaultValue={c?.title} className="input" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="summary">Descripción</label><textarea id="summary" name="summary" rows={3} defaultValue={c?.summary ?? ""} className="input" /></div>
        <div><label className="label" htmlFor="level">Nivel</label><select id="level" name="level" defaultValue={c?.level ?? "principiante"} className="input"><option value="principiante">Principiante</option><option value="intermedio">Intermedio</option><option value="profesional">Profesional</option></select></div>
        <div><label className="label" htmlFor="price">Precio de referencia (€)</label><input id="price" name="price" type="number" step="0.01" min="0" defaultValue={c ? c.price_cents / 100 : 0} className="input" /></div>
        <div><label className="label" htmlFor="hotmart">ID de producto en Hotmart</label><input id="hotmart" name="hotmart" defaultValue={c?.hotmart_product_id ?? ""} className="input" /></div>
        <div><label className="label" htmlFor="pass">Nota mínima examen final (%)</label><input id="pass" name="pass" type="number" min="1" max="100" defaultValue={c?.final_exam_pass_percent ?? 70} className="input" /></div>
        {c && <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="published" defaultChecked={c.published} />Curso publicado (visible para alumnos matriculados)</label>}
      </div>
      <Msg s={s} /><button className="btn-primary" disabled={p}>{c ? "Guardar curso" : "Crear curso"}</button>
    </form>
  );
}

export function LessonForm({ l, slidesJson, glossaryText }: { l: any; slidesJson: string; glossaryText: string }) {
  const [s, a, p] = useActionState(saveLessonAction, init);
  return (
    <form action={a} className="space-y-4">
      <input type="hidden" name="id" value={l.id} />
      <div className="card grid gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2"><label className="label" htmlFor="title">Título</label><input id="title" name="title" defaultValue={l.title} required className="input" /></div>
        <div><label className="label" htmlFor="status">Estado</label><select id="status" name="status" defaultValue={l.status} className="input"><option value="pending">Pendiente de producción</option><option value="draft">Borrador</option><option value="published">Publicada</option></select></div>
        <div><label className="label" htmlFor="duration">Duración (min)</label><input id="duration" name="duration" type="number" min="0" defaultValue={l.duration_min} className="input" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="video_url">URL de vídeo externo (https, opcional)</label><input id="video_url" name="video_url" defaultValue={l.video_url ?? ""} className="input" placeholder="https://…" /></div>
      </div>
      <div className="card"><label className="label" htmlFor="objectives">Objetivos (uno por línea)</label><textarea id="objectives" name="objectives" rows={5} defaultValue={(l.objectives as string[]).join("\n")} className="input" /></div>
      <div className="card"><label className="label" htmlFor="content">Apuntes (Markdown: ## títulos, listas, **negrita**, tablas, imágenes /illustrations/…)</label><textarea id="content" name="content" rows={16} defaultValue={l.content_md} className="input font-mono text-xs" /></div>
      <div className="card"><label className="label" htmlFor="glossary">Glosario (formato «término: definición», uno por línea)</label><textarea id="glossary" name="glossary" rows={5} defaultValue={glossaryText} className="input font-mono text-xs" /></div>
      <details className="card"><summary className="cursor-pointer font-semibold text-navy">Diapositivas de la clase (JSON avanzado)</summary><textarea name="slides" rows={12} defaultValue={slidesJson} className="input mt-3 font-mono text-xs" aria-label="Diapositivas en JSON" /></details>
      <Msg s={s} /><button className="btn-primary" disabled={p}>Guardar lección</button>
    </form>
  );
}

export function UploadVideo({ lessonId }: { lessonId: number }) {
  const [s, a, p] = useActionState(uploadVideoAction, init);
  return (<form action={a} className="space-y-2"><input type="hidden" name="lesson_id" value={lessonId} /><input type="file" name="file" accept="video/mp4,video/webm" required className="input" aria-label="Archivo de vídeo" /><Msg s={s} /><button className="btn-ghost" disabled={p}>{p ? "Subiendo…" : "Subir vídeo (MP4/WebM, máx. 200 MB)"}</button></form>);
}
export function UploadResource({ lessonId }: { lessonId: number }) {
  const [s, a, p] = useActionState(uploadResourceAction, init);
  return (<form action={a} className="space-y-2"><input type="hidden" name="lesson_id" value={lessonId} />
    <div className="grid gap-2 sm:grid-cols-3"><input name="title" required placeholder="Título del recurso" className="input" aria-label="Título del recurso" /><select name="kind" className="input" aria-label="Tipo"><option value="pdf">PDF</option><option value="pptx">PowerPoint (.pptx)</option></select><input type="file" name="file" accept=".pdf,.pptx" required className="input" aria-label="Archivo" /></div>
    <div className="flex flex-wrap gap-4 text-sm"><label className="flex items-center gap-2"><input type="checkbox" name="library" defaultChecked />Mostrar en la biblioteca</label><label className="flex items-center gap-2"><input type="checkbox" name="staff_only" />Solo personal docente</label></div>
    <Msg s={s} /><button className="btn-ghost" disabled={p}>Incorporar recurso</button></form>);
}

export function QuizForm({ z }: { z: any }) {
  const [s, a, p] = useActionState(saveQuizAction, init);
  return (<form action={a} className="card grid gap-3 sm:grid-cols-4"><input type="hidden" name="id" value={z.id} />
    <div className="sm:col-span-4"><label className="label" htmlFor="qt">Título</label><input id="qt" name="title" defaultValue={z.title} required className="input" /></div>
    <div className="sm:col-span-4"><label className="label" htmlFor="qi">Introducción</label><textarea id="qi" name="intro" rows={2} defaultValue={z.intro} className="input" /></div>
    <div><label className="label" htmlFor="qp">Nota mínima (%)</label><input id="qp" name="pass" type="number" min="1" max="100" defaultValue={z.pass_percent} className="input" /></div>
    <div><label className="label" htmlFor="qa">Intentos (0 = ilimitados)</label><input id="qa" name="attempts" type="number" min="0" defaultValue={z.max_attempts} className="input" /></div>
    <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium"><input type="checkbox" name="published" defaultChecked={z.published} />Publicado</label>
    <div className="sm:col-span-4"><Msg s={s} /><button className="btn-primary mt-2" disabled={p}>Guardar configuración</button></div></form>);
}

const TEMPLATES: Record<string, { data: unknown; solution: unknown }> = {
  mcq: { data: { options: ["Opción A", "Opción B", "Opción C"] }, solution: { correct: 0 } },
  tf: { data: {}, solution: { correct: true } },
  match: { data: { left: ["Elemento 1", "Elemento 2"], right: ["Pareja A", "Pareja B"] }, solution: { pairs: [0, 1] } },
  order: { data: { items: ["Paso mostrado 1", "Paso mostrado 2", "Paso mostrado 3"] }, solution: { order: [1, 0, 2] } },
  identify: { data: { items: [{ icon: "bulb" }, { icon: "battery" }], options: ["Bombilla", "Batería", "Interruptor"] }, solution: { answers: [0, 1] } },
  calc: { data: { unit: "A", hint: "Escribe solo el número" }, solution: { value: 1, tolerancePct: 1 } },
  fill: { data: { text: "Texto con {0} y {1}.", blanks: [{ options: ["a", "b"] }, { options: ["c", "d"] }] }, solution: { answers: [0, 1] } },
  case: { data: { scenario: "Describe el caso…", options: ["Opción A", "Opción B", "Opción C"] }, solution: { correct: 0 } },
};
export function QuestionForm({ quizId, q: qq }: { quizId: number; q?: any }) {
  const [s, a, p] = useActionState(saveQuestionAction, init);
  const [type, setType] = useState<string>(qq?.type ?? "mcq");
  const [data, setData] = useState(JSON.stringify(qq?.data ?? TEMPLATES.mcq.data, null, 1));
  const [sol, setSol] = useState(JSON.stringify(qq?.solution ?? TEMPLATES.mcq.solution, null, 1));
  return (
    <form action={a} className="card space-y-3">
      <input type="hidden" name="quiz_id" value={quizId} />{qq && <input type="hidden" name="id" value={qq.id} />}
      <div className="grid gap-3 sm:grid-cols-4">
        <div><label className="label">Tipo</label><select name="type" value={type} className="input" onChange={(e) => { setType(e.target.value); if (!qq) { setData(JSON.stringify(TEMPLATES[e.target.value].data, null, 1)); setSol(JSON.stringify(TEMPLATES[e.target.value].solution, null, 1)); } }}>{QUESTION_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABEL[t]}</option>)}</select></div>
        <div><label className="label">Puntos</label><input name="points" type="number" step="0.5" min="0.5" defaultValue={qq?.points ?? 1} className="input" /></div>
        <div className="sm:col-span-2"><label className="label">Tema de repaso</label><input name="review_topic" defaultValue={qq?.review_topic ?? ""} className="input" /></div>
      </div>
      <div><label className="label">Enunciado</label><textarea name="prompt" rows={2} required defaultValue={qq?.prompt} className="input" /></div>
      <div className="grid gap-3 lg:grid-cols-2"><div><label className="label">Datos visibles al alumno (JSON)</label><textarea name="data" rows={8} value={data} onChange={(e) => setData(e.target.value)} className="input font-mono text-xs" /></div>
        <div><label className="label">Solución (JSON, nunca se envía al navegador antes de corregir)</label><textarea name="solution" rows={8} value={sol} onChange={(e) => setSol(e.target.value)} className="input font-mono text-xs" /></div></div>
      <div><label className="label">Explicación de la respuesta</label><textarea name="explanation" rows={2} defaultValue={qq?.explanation ?? ""} className="input" /></div>
      <Msg s={s} /><button className="btn-primary" disabled={p}>{qq ? "Guardar pregunta" : "Añadir pregunta"}</button>
    </form>
  );
}

export function StaffForm() {
  const [s, a, p] = useActionState(createStaffAction, init);
  return (<form action={a} className="card grid gap-3 sm:grid-cols-2"><h2 className="sm:col-span-2 text-lg font-bold text-navy">Crear cuenta de personal</h2>
    <input name="name" required placeholder="Nombre" className="input" aria-label="Nombre" /><input name="email" type="email" required placeholder="Correo" className="input" aria-label="Correo" />
    <select name="role" className="input" aria-label="Rol"><option value="profesor">Profesor</option><option value="admin">Administrador</option></select><input name="password" type="password" required minLength={10} placeholder="Contraseña inicial (≥10, letras y números)" className="input" aria-label="Contraseña" autoComplete="new-password" />
    <div className="sm:col-span-2"><Msg s={s} /><button className="btn-primary mt-2" disabled={p}>Crear cuenta</button></div></form>);
}

export function HotmartTestForm({ courses }: { courses: { id: number; title: string }[] }) {
  const [s, a, p] = useActionState(hotmartTestEventAction, init);
  return (<form action={a} className="card grid gap-3 sm:grid-cols-2"><h2 className="sm:col-span-2 text-lg font-bold text-navy">Generar evento de PRUEBA</h2>
    <p className="sm:col-span-2 text-sm text-slate">Genera un evento marcado como prueba que atraviesa el mismo flujo que un webhook real (registro, idempotencia, matrícula). No simula pagos ni crea confirmaciones de compra reales.</p>
    <input name="email" type="email" required placeholder="Correo del comprador" className="input" aria-label="Correo del comprador" />
    <select name="course_id" className="input" aria-label="Curso">{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
    <select name="type" className="input" aria-label="Tipo de evento"><option value="PURCHASE_APPROVED">PURCHASE_APPROVED (concede acceso)</option><option value="PURCHASE_REFUNDED">PURCHASE_REFUNDED (retira acceso)</option><option value="PURCHASE_CANCELED">PURCHASE_CANCELED</option><option value="PURCHASE_DELAYED">PURCHASE_DELAYED (se ignora)</option></select>
    <input name="txn" placeholder="Transacción (opcional, para reembolsos)" className="input" aria-label="Transacción" />
    <label className="sm:col-span-2 flex items-center gap-2 text-sm"><input type="checkbox" name="repeat" />Usar identificador determinista (para probar la protección frente a eventos duplicados)</label>
    <div className="sm:col-span-2"><Msg s={s} /><button className="btn-primary mt-2" disabled={p}>Enviar evento de prueba</button></div></form>);
}
