import { redirect } from "next/navigation";
import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";
import { Logo } from "@/components/Logo";
import { getUser } from "@/lib/session";
export const metadata = { title: "Crear cuenta" };
export default async function Page() {
  if (await getUser()) redirect("/campus");
  return <main id="main" className="grid min-h-dvh place-items-center p-4"><div className="w-full max-w-md"><Link href="/" className="mb-6 block"><Logo /></Link><AuthForm mode="register" /></div></main>;
}
