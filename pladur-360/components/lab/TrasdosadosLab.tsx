"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Scissors } from "lucide-react";
import { PART_INFO, SceneCanvas } from "@/components/three/common";
import type { TrasLayers } from "@/components/three/OtherScenes";
const TrasdosadoScene = dynamic(() => import("@/components/three/OtherScenes").then((m) => m.TrasdosadoScene), { ssr: false });

export default function TrasdosadosLab() {
  const [modo, setModo] = useState<"directo" | "autoportante" | "comparar">("comparar");
  const [layers, setLayers] = useState<TrasLayers>({ muro: true, estructura: true, aislamiento: true, placa: true });
  const [cut, setCut] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  useEffect(() => { fetch("/api/lab", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tool: "trasdosados" }) }); }, []);
  const rows: Array<[string, string, string]> = [
    ["Cómo se fija", "Placas pegadas al muro con pelladas de adhesivo.", "Estructura propia de canales y montantes separada del muro; las placas se atornillan a ella."],
    ["Cámara", "No hay cámara: la placa queda prácticamente contra el muro.", "Hay cámara entre muro y placa, donde puede ir aislamiento e instalaciones."],
    ["Soporte", "Exige un muro estable y razonablemente plano.", "Admite muros irregulares: la estructura corrige la planeidad."],
    ["Espacio ocupado", "Ocupa poco espesor.", "Ocupa más espesor (el de la cámara y la estructura)."],
    ["Aislamiento", "Solo si se combina con un panel aislante adherido, según sistema.", "Se aloja en la cámara, según sistema."],
  ];
  return (
    <div className="space-y-3">
      <div className="card flex flex-wrap items-center gap-2">
        {(["comparar", "directo", "autoportante"] as const).map((m) => (<button key={m} className={`btn ${modo === m ? "btn-dark" : "btn-ghost"}`} aria-pressed={modo === m} onClick={() => setModo(m)} data-testid={`tras-${m}`}>{m === "comparar" ? "Comparar los dos" : m === "directo" ? "Directo" : "Autoportante"}</button>))}
        <span className="mx-2 hidden h-6 w-px bg-slate-300 md:block" />
        {(Object.keys(layers) as Array<keyof TrasLayers>).map((k) => (<button key={k} className={`btn py-1.5 text-sm ${layers[k] ? "btn-ghost" : "bg-slate-200 text-slate-500"}`} aria-pressed={layers[k]} onClick={() => setLayers({ ...layers, [k]: !layers[k] })}>{layers[k] ? "👁" : "🚫"} {k}</button>))}
        <button className={`btn py-1.5 text-sm ${cut ? "btn-dark" : "btn-ghost"}`} aria-pressed={cut} onClick={() => setCut(!cut)} data-testid="tras-corte"><Scissors size={14} />Corte</button>
      </div>
      <SceneCanvas height={500}><TrasdosadoScene modo={modo} layers={layers} cut={cut} onPick={setSel} selected={sel} /></SceneCanvas>
      {sel && PART_INFO[sel] && <p className="rounded-lg bg-slate-50 p-3 text-sm" data-testid="tras-info"><b>{PART_INFO[sel].name}.</b> {PART_INFO[sel].text}</p>}
      <div className="card overflow-x-auto"><h2 className="font-extrabold">Diferencias principales</h2>
        <table className="mt-2 w-full text-sm"><thead><tr className="border-b text-left"><th className="py-1">Aspecto</th><th>Trasdosado directo</th><th>Trasdosado autoportante</th></tr></thead>
          <tbody>{rows.map(([a, b, c]) => (<tr key={a} className="border-b border-slate-100 align-top"><td className="py-1.5 pr-2 font-bold">{a}</td><td className="pr-2">{b}</td><td>{c}</td></tr>))}</tbody></table>
        <p className="mt-2 text-xs text-slate-500">Comparación cualitativa y esquemática. Las condiciones de uso, espesores y distancias de cada solución las fija la documentación del sistema.</p></div>
    </div>
  );
}
