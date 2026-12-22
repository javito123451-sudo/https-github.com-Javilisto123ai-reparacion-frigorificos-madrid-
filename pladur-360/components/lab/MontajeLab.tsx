"use client";
import dynamic from "next/dynamic";
import { useMemo, useRef, useState } from "react";
import { Eye, EyeOff, RotateCcw, Scissors } from "lucide-react";
import { ZERO, makeGeom, type PartitionValues } from "@/components/three/PartitionScene";
import { PART_INFO, SceneCanvas } from "@/components/three/common";
import { useTween } from "@/components/three/useTween";
import SheetBanner from "@/components/SheetBanner";
import type { SystemSheetParams } from "@/lib/sheets";

const PartitionScene = dynamic(() => import("@/components/three/PartitionScene").then((m) => m.PartitionScene), { ssr: false });
interface SheetRow { id: number; slug: string; name: string; verified: boolean; source_doc: string | null; params: SystemSheetParams }

const CAM = { pos: [3.6, 2.0, 4.6] as [number, number, number], target: [0, 1.2, 0] as [number, number, number] };
const CAM_CUT = { pos: [3.8, 1.7, 2.6] as [number, number, number], target: [-0.1, 1.3, 0] as [number, number, number] };
const CAM_BACK = { pos: [-3, 1.8, -4.4] as [number, number, number], target: [0, 1.3, 0] as [number, number, number] };

export default function MontajeLab({ sheets }: { sheets: SheetRow[] }) {
  const [slug, setSlug] = useState(sheets[0]?.slug ?? "");
  const sheet = sheets.find((s) => s.slug === slug) ?? sheets[0];
  const p = sheet.params;
  const capas = Math.max(1, p.capasMax);
  const g = useMemo(() => makeGeom({ sepMm: p.perfileria.separacionMontantesMm, boardWmm: p.placa.anchoMm, screwMm: p.fijacion.separacionTornillosCapa1Mm, capas }), [p, capas]);

  const [s, setS] = useState({ replanteo: false, canales: false, montantes: 0, aislamiento: false, capasA: 0, capasB: 0, torA: false, torB: false, juntas: false, corte: false });
  const [vis, setVis] = useState({ canales: true, montantes: true, aislamiento: true, placas: true, tornillos: true, juntas: true });
  const [msg, setMsg] = useState<{ ok: boolean; text: string }>({ ok: true, text: "Empieza por el replanteo: marca en el suelo la línea del futuro tabique." });
  const [selected, setSelected] = useState<string | null>(null);
  const [camSide, setCamSide] = useState<"front" | "back">("front");
  const reported = useRef(false);

  const needInsul = p.aislamiento.incluido;
  const montAll = s.montantes >= g.nMont;
  const faceADone = s.capasA >= capas, faceBDone = s.capasB >= capas;
  const complete = s.canales && montAll && (!needInsul || s.aislamiento) && faceADone && faceBDone && s.torA && s.torB && s.juntas;
  if (complete && !reported.current) { reported.current = true; fetch("/api/lab", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tool: "montaje_completo", detail: { sheet: slug } }) }); }

  const say = (ok: boolean, text: string) => setMsg({ ok, text });
  const act = (cond: boolean, err: string, fn: () => void, okText: string) => { if (!cond) return say(false, err); fn(); say(true, okText); };
  const reset = () => { setS({ replanteo: false, canales: false, montantes: 0, aislamiento: false, capasA: 0, capasB: 0, torA: false, torB: false, juntas: false, corte: false }); setSelected(null); reported.current = false; say(true, "Montaje reiniciado. Empieza por el replanteo."); };

  const target: PartitionValues = {
    ...ZERO,
    replanteo: s.replanteo ? 1 : 0,
    canales: s.canales && vis.canales ? 1 : 0,
    montantes: vis.montantes ? Math.min(1, s.montantes / g.nMont) : 0,
    aislamiento: s.aislamiento && vis.aislamiento ? 1 : 0,
    placaA: vis.placas ? s.capasA : 0, placaB: vis.placas ? s.capasB : 0,
    tornillosA: s.torA && vis.tornillos ? 1 : 0, tornillosB: s.torB && vis.tornillos ? 1 : 0,
    juntas: s.juntas && vis.juntas ? 1 : 0, acabado: 0, corte: s.corte ? 1 : 0,
  };
  const v = useTween(target as any, 1.6) as PartitionValues;
  const cam = s.corte ? CAM_CUT : camSide === "back" ? CAM_BACK : CAM;

  const Btn = ({ children, onClick, id, done }: { children: React.ReactNode; onClick: () => void; id: string; done?: boolean }) => (
    <button className={`btn w-full justify-between ${done ? "btn-ghost" : "btn-dark"}`} onClick={onClick} data-testid={id}>{children}<span aria-hidden>{done ? "✓" : ""}</span></button>
  );

  return (
    <div className="space-y-3">
      <div className="card grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <label className="label" htmlFor="sistema">Sistema de la biblioteca</label>
          <select id="sistema" className="input" value={slug} onChange={(e) => { setSlug(e.target.value); reset(); }} data-testid="sheet-select">
            {sheets.map((x) => (<option key={x.slug} value={x.slug}>{x.name}{x.verified ? " (verificada)" : " (demo)"}</option>))}
          </select>
          <p className="mt-1 text-xs text-slate-600">{p.descripcion} · {capas} capa(s) de placa por cara · separación de montantes: {p.perfileria.separacionMontantesMm ?? "no definida en la ficha"} mm · {g.nMont} montantes en este módulo de {g.L} m.</p>
        </div>
        <button className="btn btn-ghost" onClick={reset} data-testid="reset"><RotateCcw size={16} />Reiniciar</button>
      </div>
      <SheetBanner verified={sheet.verified} source={sheet.source_doc} name={sheet.name} />
      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <div className="space-y-3">
          <section className="card space-y-2" aria-label="Pasos de montaje">
            <h2 className="font-extrabold">Montaje paso a paso</h2>
            <Btn id="step-replanteo" done={s.replanteo} onClick={() => act(true, "", () => setS({ ...s, replanteo: true }), "Replanteo marcado. Esta línea guía canales y montantes.")}>1. Replanteo</Btn>
            <Btn id="step-canales" done={s.canales} onClick={() => act(s.replanteo, "Primero haz el replanteo.", () => setS({ ...s, canales: true }), "Canales fijados a suelo y techo, siguiendo la línea de replanteo.")}>2. Canales (suelo y techo)</Btn>
            <div className="flex gap-2">
              <button className="btn btn-dark flex-1" data-testid="step-montante" onClick={() => act(s.canales && s.montantes < g.nMont, s.canales ? "Ya has colocado todos los montantes." : "Primero fija los canales: los montantes se insertan en ellos.", () => setS({ ...s, montantes: s.montantes + 1 }), `Montante ${s.montantes + 1} de ${g.nMont} colocado.`)}>3. + Montante ({s.montantes}/{g.nMont})</button>
              <button className="btn btn-ghost" data-testid="step-montantes-todos" onClick={() => act(s.canales, "Primero fija los canales.", () => setS({ ...s, montantes: g.nMont }), `Los ${g.nMont} montantes están colocados a la separación de la ficha.`)}>Todos</button>
            </div>
            {needInsul
              ? <Btn id="step-aislamiento" done={s.aislamiento} onClick={() => act(montAll, "Completa antes todos los montantes: el aislamiento va entre ellos.", () => setS({ ...s, aislamiento: true }), "Aislamiento colocado en la cámara, entre montantes.")}>4. Aislamiento</Btn>
              : <p className="rounded bg-slate-100 p-2 text-xs text-slate-600">Este sistema no incluye aislamiento según su ficha.</p>}
            <div className="flex gap-2">
              <button className="btn btn-dark flex-1" data-testid="step-placaA" onClick={() => act(montAll && (!needInsul || s.aislamiento) && s.capasA < capas, s.capasA >= capas ? "La cara A ya tiene todas sus capas." : "Termina la estructura (y el aislamiento, si lo lleva) antes de colocar placas.", () => setS({ ...s, capasA: s.capasA + 1 }), `Cara A: capa ${s.capasA + 1} de ${capas} colocada.`)}>5. Placa cara A ({s.capasA}/{capas})</button>
              <button className="btn btn-dark flex-1" data-testid="step-torA" disabled={s.torA} onClick={() => act(faceADone, "Coloca antes todas las capas de placa de la cara A.", () => setS({ ...s, torA: true }), "Cara A atornillada a los montantes.")}>Atornillar A</button>
            </div>
            <div className="flex gap-2">
              <button className="btn btn-dark flex-1" data-testid="step-placaB" onClick={() => act(s.torA && s.capasB < capas, s.capasB >= capas ? "La cara B ya tiene todas sus capas." : "Cierra y atornilla primero la cara A.", () => { setS({ ...s, capasB: s.capasB + 1 }); setCamSide("back"); }, `Cara B: capa ${s.capasB + 1} de ${capas} colocada. Antes de cerrar una cara se comprueba la cámara.`)}>6. Placa cara B ({s.capasB}/{capas})</button>
              <button className="btn btn-dark flex-1" data-testid="step-torB" disabled={s.torB} onClick={() => act(faceBDone, "Coloca antes todas las capas de la cara B.", () => setS({ ...s, torB: true }), "Cara B atornillada.")}>Atornillar B</button>
            </div>
            <Btn id="step-juntas" done={s.juntas} onClick={() => act(s.torA && s.torB, "Primero atornilla las dos caras.", () => { setS({ ...s, juntas: true }); setCamSide("front"); }, "Cinta y pasta aplicadas en las juntas: superficie continua.")}>7. Tratamiento de juntas</Btn>
          </section>
          <section className="card space-y-2" aria-label="Vista y capas">
            <h2 className="font-extrabold">Vista y capas</h2>
            <button className={`btn w-full ${s.corte ? "btn-dark" : "btn-ghost"}`} onClick={() => { setS({ ...s, corte: !s.corte }); say(true, !s.corte ? "Vista de corte activada: se ven las capas (placa · cámara · placa) y los canales." : "Vista de corte desactivada."); }} aria-pressed={s.corte} data-testid="toggle-corte"><Scissors size={16} />{s.corte ? "Quitar corte" : "Activar vista de corte"}</button>
            <div className="grid grid-cols-2 gap-1.5">
              {(Object.keys(vis) as Array<keyof typeof vis>).map((k) => (
                <button key={k} className={`btn justify-start py-1.5 text-sm ${vis[k] ? "btn-ghost" : "bg-slate-200 text-slate-500"}`} aria-pressed={vis[k]} data-testid={`vis-${k}`} onClick={() => setVis({ ...vis, [k]: !vis[k] })}>
                  {vis[k] ? <Eye size={14} /> : <EyeOff size={14} />}<span className="capitalize">{k}</span></button>))}
            </div>
          </section>
        </div>
        <div className="space-y-3">
          <div className="relative">
            <SceneCanvas height={520}><PartitionScene g={g} v={v} onPick={(id) => setSelected(id)} selected={selected} cam={cam} camToken={`${s.corte}-${camSide}-${slug}`} /></SceneCanvas>
            <div className="absolute right-3 top-3 flex gap-1.5">
              <button className="btn btn-ghost py-1 text-xs" onClick={() => setCamSide("front")}>Cara A</button>
              <button className="btn btn-ghost py-1 text-xs" onClick={() => setCamSide("back")}>Cara B</button>
            </div>
          </div>
          <p role="status" data-testid="lab-msg" className={`rounded-lg p-3 text-sm font-semibold ${msg.ok ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}>{msg.ok ? "ℹ️ " : "⛔ "}{msg.text}</p>
          {complete && <p className="rounded-lg bg-[#182B3A] p-3 font-bold text-white" data-testid="lab-complete">🏁 ¡Tabique completo! Activa el corte para repasar todas las capas.</p>}
          <section className="card" aria-label="Componente seleccionado">
            <h2 className="font-extrabold">Identificar componentes</h2>
            <p className="text-sm text-slate-600">Pulsa una pieza en el 3D o elige aquí:</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {["canal", "montante", "aislamiento", "placa", "tornillo", "junta"].map((id) => (<button key={id} className={`btn py-1 text-sm ${selected === id ? "btn-primary" : "btn-ghost"}`} onClick={() => setSelected(id)} data-testid={`pick-${id}`}>{PART_INFO[id].name.split(" (")[0]}</button>))}
            </div>
            {selected && PART_INFO[selected] && (<div className="mt-3 rounded-lg bg-slate-50 p-3" data-testid="part-info"><p className="font-extrabold">{PART_INFO[selected].name}</p><p className="text-sm">{PART_INFO[selected].text}</p></div>)}
          </section>
        </div>
      </div>
    </div>
  );
}
