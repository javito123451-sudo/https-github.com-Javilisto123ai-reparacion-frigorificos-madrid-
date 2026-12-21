"use client";
import { useState } from "react";
import { CircuitLab } from "./CircuitLab";
import { OhmLab } from "./OhmLab";
import { SeriesParallelLab } from "./SeriesParallelLab";
import { MultimeterLab } from "./MultimeterLab";

const TABS = [
  { id: "basico", label: "1 · Circuito básico", desc: "Batería, interruptor, bombilla y resistencia: monta el circuito y observa cuándo circula la corriente." },
  { id: "ohm", label: "2 · Ley de Ohm", desc: "V = I × R. Modifica dos magnitudes y calcula la tercera con el desarrollo completo." },
  { id: "serie", label: "3 · Serie y paralelo", desc: "Compara resistencia equivalente, tensión, corriente y brillo de las bombillas." },
  { id: "polimetro", label: "4 · Polímetro virtual", desc: "Mide tensión, intensidad y resistencia y comprende qué significa cada lectura." },
];

export function LabTabs({ completed }: { completed: string[] }) {
  const [tab, setTab] = useState("basico");
  const cur = TABS.find((t) => t.id === tab)!;
  return (
    <div>
      <div role="tablist" aria-label="Simuladores" className="mb-2 flex flex-wrap gap-2">
        {TABS.map((t) => <button key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls="lab-panel" onClick={() => setTab(t.id)} className={tab === t.id ? "btn-primary" : "btn-ghost"}>{t.label}</button>)}
      </div>
      <p className="mb-4 text-sm text-slate">{cur.desc}</p>
      <div role="tabpanel" id="lab-panel" aria-labelledby={`tab-${tab}`}>
        {tab === "basico" && <CircuitLab completed={completed} />}
        {tab === "ohm" && <OhmLab completed={completed} />}
        {tab === "serie" && <SeriesParallelLab completed={completed} />}
        {tab === "polimetro" && <MultimeterLab completed={completed} />}
      </div>
    </div>
  );
}
