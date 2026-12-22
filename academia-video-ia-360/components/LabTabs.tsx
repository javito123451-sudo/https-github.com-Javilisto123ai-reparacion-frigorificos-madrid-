"use client";
import { useState } from "react";
import { PromptBuilder } from "./PromptBuilder";
import { PromptReviewer } from "./PromptReviewer";
import { CreditsCalc } from "./CreditsCalc";
import { ClipPlanner } from "./ClipPlanner";

const TABS = [
  { id: "builder", label: "Constructor de prompts" },
  { id: "reviewer", label: "Revisor de prompts" },
  { id: "credits", label: "Calculadora de créditos" },
  { id: "planner", label: "Guion por clips" },
] as const;

export function LabTabs({ builderDone }: { builderDone: boolean }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("builder");
  return (
    <div>
      <div role="tablist" aria-label="Simuladores" className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls={`panel-${t.id}`} onClick={() => setTab(t.id)}
            className={`btn btn-sm shrink-0 ${tab === t.id ? "btn-primary" : ""}`}>{t.label}</button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "builder" && <PromptBuilder done={builderDone} />}
        {tab === "reviewer" && <PromptReviewer />}
        {tab === "credits" && <CreditsCalc />}
        {tab === "planner" && <ClipPlanner />}
      </div>
    </div>
  );
}
