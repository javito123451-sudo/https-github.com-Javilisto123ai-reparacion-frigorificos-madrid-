import Link from "next/link";
export default function LabTabs({ active }: { active: string }) {
  const tabs = [["montaje", "1 · Montaje de tabique"], ["calculadora", "2 · Calculadora de materiales"], ["trasdosados", "3 · Trasdosados"], ["techos", "4 · Techos"]];
  return (
    <nav aria-label="Simuladores del laboratorio" className="mb-4 flex flex-wrap gap-2">
      {tabs.map(([k, l]) => (<Link key={k} href={`/campus/laboratorio/${k}`} className={`btn ${active === k ? "btn-dark" : "btn-ghost"}`} aria-current={active === k ? "page" : undefined}>{l}</Link>))}
    </nav>
  );
}
