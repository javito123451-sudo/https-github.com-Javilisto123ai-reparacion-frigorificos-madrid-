import Link from "next/link";
import { Logo } from "@/components/ui";
import { ResetPasswordForm } from "@/components/AuthForm";
import { tokenIsValid } from "@/lib/password-reset";

export const metadata = { title: "Nueva contraseña", referrer: "no-referrer" };
export default async function Restablecer({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const valid = await tokenIsValid(token);
  return (
    <main id="contenido" className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 block"><Logo height={40} /></Link>
        {valid ? <><h1 className="mb-1 text-2xl font-extrabold text-navy">Crea tu nueva contraseña</h1><p className="mb-6 text-slate">Al guardarla se cerrarán todas tus sesiones abiertas.</p><ResetPasswordForm token={token} /></> :
          <><h1 className="mb-2 text-2xl font-extrabold text-navy">Enlace no válido o caducado</h1><p className="mb-6 text-slate">Los enlaces caducan a los 60 minutos y solo se pueden usar una vez.</p><Link className="btn-primary" href="/recuperar">Solicitar un enlace nuevo</Link></>}
      </div>
    </main>
  );
}
