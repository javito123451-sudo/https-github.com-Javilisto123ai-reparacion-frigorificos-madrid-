import { redirect } from "next/navigation";
import Link from "next/link";
import { getUser } from "@/lib/auth";
import { Logo } from "@/components/ui";
import { RequestResetForm } from "@/components/AuthForm";

export const metadata = { title: "Recuperar contraseña" };
export default async function Recuperar() {
  if (await getUser()) redirect("/campus/perfil");
  return (
    <main id="contenido" className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 block"><Logo height={40} /></Link>
        <h1 className="mb-1 text-2xl font-extrabold text-navy">Recuperar contraseña</h1>
        <p className="mb-6 text-slate">Escribe el correo con el que te registraste y te enviaremos un enlace para crear una nueva contraseña.</p>
        <RequestResetForm />
      </div>
    </main>
  );
}
