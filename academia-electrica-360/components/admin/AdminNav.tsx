"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { Logo } from "@/components/ui";
import { logoutAction } from "@/app/actions/auth";

export function AdminNav({ user, items }: { user: { name: string; role: string }; items: { href: string; label: string; icon: string }[] }) {
  const path = usePathname(); const [open, setOpen] = useState(false);
  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between bg-navy-800 px-4 py-3 lg:hidden"><Logo white height={28} /><button aria-label="Abrir menú" aria-expanded={open} onClick={() => setOpen(!open)} className="rounded-lg p-2 text-white"><Icon name={open ? "x" : "menu"} /></button></header>
      <aside className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-navy-800 transition-transform lg:translate-x-0 ${open ? "translate-x-0 pt-14" : "-translate-x-full"} lg:pt-0`}>
        <div className="hidden border-b border-white/10 p-5 lg:block"><Logo white height={36} /><div className="mt-2 inline-block rounded bg-gold px-2 py-0.5 text-[10px] font-extrabold tracking-widest text-navy">ADMINISTRACIÓN</div></div>
        <nav aria-label="Administración" className="flex-1 space-y-1 overflow-y-auto p-3">
          {items.map((i) => { const a = i.href === "/admin" ? path === "/admin" : path.startsWith(i.href); return <Link key={i.href} href={i.href} onClick={() => setOpen(false)} aria-current={a ? "page" : undefined} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${a ? "bg-white/15 text-gold" : "text-white/80 hover:bg-white/10"}`}><Icon name={i.icon} size={18} />{i.label}</Link>; })}
          <Link href="/campus" className="mt-3 flex items-center gap-3 rounded-lg border border-gold/40 px-3 py-2.5 text-sm font-semibold text-gold hover:bg-white/10"><Icon name="book" size={18} />Ver campus (alumno)</Link>
        </nav>
        <div className="border-t border-white/10 p-4"><div className="mb-2 truncate text-sm font-semibold text-white">{user.name}</div><div className="mb-3 text-xs capitalize text-white/60">{user.role}</div>
          <form action={logoutAction}><button className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 py-2 text-sm text-white/80 hover:bg-white/10"><Icon name="logout" size={16} />Cerrar sesión</button></form></div>
      </aside>
    </>
  );
}
