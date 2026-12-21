"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { Logo, Avatar } from "@/components/ui";
import { logoutAction } from "@/app/actions/auth";

const ITEMS = [
  { href: "/campus", label: "Mi aprendizaje", icon: "home", exact: true },
  { href: "/campus/cursos", label: "Mis cursos", icon: "book" },
  { href: "/campus/lecciones", label: "Mis lecciones", icon: "list" },
  { href: "/campus/laboratorio", label: "Laboratorio virtual", icon: "flask" },
  { href: "/campus/examenes", label: "Exámenes", icon: "exam" },
  { href: "/campus/biblioteca", label: "Biblioteca", icon: "library" },
  { href: "/campus/progreso", label: "Mi progreso", icon: "chart" },
  { href: "/campus/certificados", label: "Certificados", icon: "cert" },
  { href: "/campus/perfil", label: "Mi perfil", icon: "user" },
];

export function CampusNav({ user, staff }: { user: { name: string; avatar: string; role: string }; staff: boolean }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const nav = (
    <nav aria-label="Campus" className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
      {ITEMS.map((i) => {
        const active = i.exact ? path === i.href : path.startsWith(i.href);
        return (
          <Link key={i.href} href={i.href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${active ? "bg-white/15 text-gold" : "text-white/80 hover:bg-white/10"}`}>
            <Icon name={i.icon} size={18} />{i.label}
          </Link>);
      })}
      {staff && <Link href="/admin" className="mt-3 flex items-center gap-3 rounded-lg border border-gold/40 px-3 py-2.5 text-sm font-semibold text-gold hover:bg-white/10"><Icon name="settings" size={18} />Panel de administración</Link>}
    </nav>
  );
  const foot = (
    <div className="border-t border-white/10 p-4">
      <div className="mb-3 flex items-center gap-3"><Avatar name={user.name} avatar={user.avatar} size={38} /><div className="min-w-0"><div className="truncate text-sm font-semibold text-white">{user.name}</div><div className="text-xs capitalize text-white/60">{user.role}</div></div></div>
      <form action={logoutAction}><button className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 py-2 text-sm text-white/80 hover:bg-white/10"><Icon name="logout" size={16} />Cerrar sesión</button></form>
    </div>
  );
  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between bg-navy px-4 py-3 lg:hidden">
        <Logo white height={30} />
        <button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="campus-drawer" aria-label="Abrir menú" className="rounded-lg p-2 text-white hover:bg-white/10"><Icon name={open ? "x" : "menu"} /></button>
      </header>
      {open && <div className="fixed inset-0 z-20 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
      <aside id="campus-drawer" className={`fixed inset-y-0 left-0 z-30 flex w-72 flex-col bg-navy transition-transform lg:translate-x-0 ${open ? "translate-x-0 pt-14" : "-translate-x-full"} lg:pt-0`}>
        <div className="hidden border-b border-white/10 p-5 lg:block"><Link href="/campus"><Logo white height={40} /></Link></div>
        {nav}{foot}
      </aside>
    </>
  );
}
