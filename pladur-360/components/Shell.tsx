import Link from "next/link";
import { Logo } from "@/components/brand/Brand";
import LogoutButton from "@/components/LogoutButton";
import type { SessionUser } from "@/lib/auth";
import { BookOpen, Home, PlayCircle, ListChecks, FlaskConical, FileQuestion, Library, TrendingUp, Award, User, Settings } from "lucide-react";

const NAV = [
  { href: "/campus", label: "Inicio", icon: Home },
  { href: "/campus/cursos", label: "Mis cursos", icon: BookOpen },
  { href: "/campus/continuar", label: "Continuar aprendiendo", icon: PlayCircle },
  { href: "/campus/curso/pladur-desde-cero", label: "Mis lecciones", icon: ListChecks },
  { href: "/campus/laboratorio", label: "Laboratorio", icon: FlaskConical },
  { href: "/campus/examenes", label: "Exámenes", icon: FileQuestion },
  { href: "/campus/biblioteca", label: "Biblioteca", icon: Library },
  { href: "/campus/progreso", label: "Mi progreso", icon: TrendingUp },
  { href: "/campus/certificados", label: "Certificados", icon: Award },
  { href: "/campus/perfil", label: "Perfil", icon: User },
];

export default function Shell({ user, children, admin = false, nav }: { user: SessionUser; children: React.ReactNode; admin?: boolean; nav?: Array<{ href: string; label: string }> }) {
  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-[#182B3A] text-white md:fixed md:inset-y-0 md:w-64 md:overflow-y-auto no-print">
        <div className="flex items-center justify-between px-4 py-3 md:block">
          <Link href="/campus" aria-label="PLADUR 360 inicio"><Logo height={36} inverse /></Link>
          <div className="md:hidden"><LogoutButton compact /></div>
        </div>
        <nav aria-label="Principal" className="flex gap-1 overflow-x-auto px-2 pb-2 md:block md:space-y-1 md:px-3 md:pb-4">
          {(nav ?? NAV).map((n: any) => {
            const Icon = n.icon;
            return (
              <Link key={n.href} href={n.href} className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold text-slate-100 hover:bg-white/10">
                {Icon ? <Icon size={18} className="text-[#F29B38]" /> : null}{n.label}
              </Link>
            );
          })}
          {(user.role === "administrador" || user.role === "profesor") && !admin && (
            <Link href="/admin" className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#F29B38] px-3 py-2 text-sm font-bold text-[#182B3A]"><Settings size={18} />Panel administrativo</Link>
          )}
          {admin && <Link href="/campus" className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold text-slate-100 hover:bg-white/10"><Home size={18} className="text-[#F29B38]" />Ir al campus</Link>}
        </nav>
        <div className="hidden border-t border-white/10 p-4 text-sm md:block">
          <p className="font-bold">{user.name}</p>
          <p className="mb-2 text-xs capitalize text-slate-300">{user.role}</p>
          <LogoutButton />
        </div>
      </aside>
      <main id="main" className="min-w-0 flex-1 p-4 md:ml-64 md:p-8">{children}</main>
    </div>
  );
}
