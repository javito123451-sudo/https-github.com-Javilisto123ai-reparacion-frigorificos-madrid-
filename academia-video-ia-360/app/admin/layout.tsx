import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/session";
import { Logo } from "@/components/Logo";
export const dynamic = "force-dynamic";
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const u = await getUser();
  if (!u) redirect("/entrar");
  if (u.role === "student") redirect("/campus");
  const items = [["/admin", "Resumen"], ["/admin/lecciones", "Lecciones"], ["/admin/retos", "Retos de la ruleta"], ["/admin/herramientas", "Herramientas"], ["/admin/alumnos", "Alumnos"], ...(u.role === "admin" ? [["/admin/cursos", "Cursos y precio"]] : [])];
  return (
    <div className="mx-auto max-w-6xl px-4 py-5">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <Link href="/admin"><Logo size={28} /></Link>
        <nav aria-label="Administración" className="flex flex-wrap gap-2">{items.map(([h, l]) => <Link key={h} href={h} className="btn btn-sm">{l}</Link>)}<Link href="/campus" className="btn btn-sm btn-coral">Campus</Link></nav>
      </header>
      <p className="mb-4"><span className="chip chip-coral">{u.role === "admin" ? "Administración" : "Profesorado"}</span> <span className="text-sm text-ink2">{u.name}</span></p>
      <main id="main">{children}</main>
    </div>
  );
}
