import Link from "next/link";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { Logo } from "@/components/brand/Brand";
import { getUser } from "@/lib/auth";

export const metadata = { title: "Crear cuenta" };
export default async function Page() {
  if (await getUser()) redirect("/campus");
  return (
    <main id="main" className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#182B3A] p-4">
      <Link href="/" aria-label="PLADUR 360"><Logo height={44} inverse /></Link>
      <AuthForm mode="registro" />
    </main>
  );
}
