import { redirect } from "next/navigation";
import Link from "next/link";
import { getUser } from "@/lib/auth";
import { Logo } from "@/components/ui";
import { RegisterForm } from "@/components/AuthForm";

export const metadata = { title: "Crear cuenta" };

export default async function Registro() {
  if (await getUser()) redirect("/campus");
  return (
    <main id="contenido" className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-lg">
        <Link href="/" className="mb-6 block"><Logo height={40} /></Link>
        <h1 className="mb-1 text-2xl font-extrabold text-navy">Crea tu cuenta de alumno</h1>
        <p className="mb-6 text-slate">Elige tu nivel y empieza a aprender.</p>
        <div className="card"><RegisterForm /></div>
      </div>
    </main>
  );
}
