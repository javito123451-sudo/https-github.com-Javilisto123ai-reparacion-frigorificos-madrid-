"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Scissors } from "lucide-react";
import { PART_INFO, SceneCanvas } from "@/components/three/common";
import type { TechoLayers } from "@/components/three/OtherScenes";
const TechoScene = dynamic(() => import("@/components/three/OtherScenes").then((m) => m.TechoScene), { ssr: false });

const LABELS: Record<keyof TechoLayers, string> = { forjado: "Forjado", cuelgues: "Cuelgues", primarios: "Perfiles primarios", secundarios: "Perfiles secundarios", placas: "Placas" };
export default function TechosLab() {
  const [layers, setLayers] = useState<TechoLayers>({ forjado: true, cuelgues: true, primarios: true, secundarios: true, placas: true });
  const [cut, setCut] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  useEffect(() => { fetch("/api/lab", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tool: "techos" }) }); }, []);
  return (
    <div className="space-y-3">
      <div className="card flex flex-wrap items-center gap-2">
        {(Object.keys(layers) as Array<keyof TechoLayers>).map((k) => (<button key={k} className={`btn py-1.5 text-sm ${layers[k] ? "btn-ghost" : "bg-slate-200 text-slate-500"}`} aria-pressed={layers[k]} data-testid={`techo-${k}`} onClick={() => setLayers({ ...layers, [k]: !layers[k] })}>{layers[k] ? "👁" : "🚫"} {LABELS[k]}</button>))}
        <button className={`btn py-1.5 text-sm ${cut ? "btn-dark" : "btn-ghost"}`} aria-pressed={cut} onClick={() => setCut(!cut)} data-testid="techo-corte"><Scissors size={14} />Sección transversal</button>
      </div>
      <SceneCanvas height={500}><TechoScene layers={layers} cut={cut} onPick={setSel} selected={sel} /></SceneCanvas>
      {sel && PART_INFO[sel] && <p className="rounded-lg bg-slate-50 p-3 text-sm" data-testid="techo-info"><b>{PART_INFO[sel].name}.</b> {PART_INFO[sel].text}</p>}
      <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm">Esquema de principio de un techo continuo suspendido con perfilería en dos niveles (primarios y secundarios). Existen otras configuraciones (por ejemplo, de un solo nivel o fijados directamente). Tipo de cuelgue, separaciones y cargas admisibles: según la documentación del sistema.</p>
    </div>
  );
}
