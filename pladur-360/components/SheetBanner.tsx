import { AlertTriangle, ShieldCheck } from "lucide-react";
export default function SheetBanner({ verified, source, name }: { verified: boolean; source: string | null; name: string }) {
  return verified ? (
    <p className="flex items-start gap-2 rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-900"><ShieldCheck className="mt-0.5 shrink-0" size={18} /><span><b>Ficha verificada:</b> {name}. Fuente documental: {source}.</span></p>
  ) : (
    <p role="alert" className="flex items-start gap-2 rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm text-amber-900" data-testid="unverified-banner"><AlertTriangle className="mt-0.5 shrink-0" size={18} /><span><b>Ficha NO verificada:</b> «{name}» contiene valores de demostración didáctica que no proceden de documentación de ningún fabricante. Sirve para aprender a usar la herramienta, <b>no</b> para presupuestar ni ejecutar obra.</span></p>
  );
}
