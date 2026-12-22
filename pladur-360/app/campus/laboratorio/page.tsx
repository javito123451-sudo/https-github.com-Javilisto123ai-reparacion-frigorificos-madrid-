import Link from "next/link";
import { requirePageUser } from "@/lib/auth";
import { Box, Calculator, Layers, ArrowUpFromLine } from "lucide-react";
export const metadata = { title: "Laboratorio virtual" };
export default async function Lab() {
  await requirePageUser();
  const items = [
    ["montaje", Box, "Simulador 1 · Montaje de tabique", "Elige un sistema de la biblioteca y móntalo capa a capa: canales, montantes, aislamiento, placas, tornillos y juntas. Activa el corte y consulta cada componente."],
    ["calculadora", Calculator, "Simulador 2 · Calculadora de materiales", "Calcula placas, perfilería, tornillería y aislamiento a partir de una ficha de sistema configurable, con fórmulas e hipótesis a la vista."],
    ["trasdosados", Layers, "Simulador 3 · Trasdosados", "Compara visualmente el trasdosado directo y el autoportante."],
    ["techos", ArrowUpFromLine, "Simulador 4 · Techos", "Estructura, suspensiones, perfilería, placas y sección transversal con capas activables."],
  ] as const;
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <h1 className="text-3xl font-extrabold">Laboratorio virtual</h1>
      <p className="text-slate-600">Aprende montando. Los modelos son esquemáticos y los valores técnicos proceden de fichas de sistema; las fichas de demostración no son datos de fabricante.</p>
      <div className="grid gap-4 md:grid-cols-2">
        {items.map(([k, Icon, t, d]) => (<Link key={k} href={`/campus/laboratorio/${k}`} className="card hover:border-[#F29B38]"><Icon className="text-[#F29B38]" size={28} /><h2 className="mt-2 text-lg font-extrabold">{t}</h2><p className="text-sm text-slate-600">{d}</p></Link>))}
      </div>
    </div>
  );
}
