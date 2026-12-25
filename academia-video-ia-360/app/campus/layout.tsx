import { redirect } from "next/navigation";
import { CampusNav } from "@/components/CampusNav";
import { getUser } from "@/lib/session";
import { isTestMode } from "@/lib/hotmart";

export const dynamic = "force-dynamic";
export default async function CampusLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  if (!user) redirect("/entrar");
  return (
    <div className="lg:pl-64">
      <CampusNav name={user.name} role={user.role} />
      <main id="main" className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-10">
        {isTestMode() && <p className="mb-6 border border-coral/40 bg-coral/10 px-3 py-2 text-sm"><b className="text-coral">Modo de pruebas.</b> Hotmart no está configurado: el acceso al curso es de prueba, sin compra. No se simula ningún pago.</p>}
        {children}
      </main>
    </div>
  );
}
