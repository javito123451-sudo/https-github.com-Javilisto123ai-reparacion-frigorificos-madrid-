import { redirect } from "next/navigation";
import Link from "next/link";
import { getUser } from "@/lib/auth";
import { Logo } from "@/components/ui";
import { LoginForm } from "@/components/AuthForm";

export const metadata = { title: "Iniciar sesión" };

export default async function Login({ searchParams }: { searchParams: Promise<{ cambio?: string }> }) {
  if (await getUser()) redirect("/campus");
  const sp = await searchParams;
  return (
    <main id="contenido" className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden bg-navy p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Link href="/"><Logo white height={46} /></Link>
        <div><h1 className="text-4xl font-extrabold leading-tight">Comprende.<br />Aprende.<br /><span className="text-gold">Domina la electricidad.</span></h1>
          <p className="mt-4 max-w-md text-white/70">Clases, laboratorio virtual, evaluaciones con corrección inmediata y seguimiento real de tu progreso.</p></div>
        <p className="text-xs text-white/50">Formación teórica. No acredita habilitación profesional.</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-8 block lg:hidden"><Logo height={40} /></Link>
          <h2 className="mb-1 text-2xl font-extrabold text-navy">Entrar al campus</h2>
          <p className="mb-6 text-slate">Accede con tu cuenta de alumno, profesor o administrador.</p>
          <LoginForm notice={sp.cambio ? "Contraseña cambiada. Inicia sesión de nuevo." : undefined} />
        </div>
      </div>
    </main>
  );
}
