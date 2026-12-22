"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "./Logo";
import { call } from "@/lib/client";

const ITEMS = [
  ["/campus", "Mi aprendizaje"], ["/campus/cursos", "Mis cursos"], ["/campus/lecciones", "Mis lecciones"],
  ["/campus/laboratorio", "Laboratorio virtual"], ["/campus/ruleta", "Ruleta de retos"], ["/campus/examenes", "Exámenes"],
  ["/campus/biblioteca", "Biblioteca"], ["/campus/progreso", "Mi progreso"], ["/campus/certificados", "Certificados"], ["/campus/perfil", "Mi perfil"],
] as const;

export function CampusNav({ name, role }: { name: string; role: string }) {
  const path = usePathname(); const router = useRouter(); const [open, setOpen] = useState(false);
  const active = (h: string) => (h === "/campus" ? path === "/campus" : path.startsWith(h));
  const links = (
    <ul className="space-y-1">
      {ITEMS.map(([h, l]) => (
        <li key={h}><Link href={h} onClick={() => setOpen(false)} aria-current={active(h) ? "page" : undefined}
          className={`block border-l-2 px-3 py-2.5 text-[0.95rem] ${active(h) ? "border-cyan bg-cyan/10 text-cyan" : "border-transparent text-ink2 hover:border-line hover:text-ink"}`}>{l}</Link></li>
      ))}
      {(role === "admin" || role === "teacher") && <li><Link href="/admin" className="block border-l-2 border-transparent px-3 py-2.5 text-coral hover:border-coral">Administración</Link></li>}
    </ul>
  );
  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-bg/95 px-4 py-3 backdrop-blur lg:hidden">
        <Link href="/campus"><Logo size={26} /></Link>
        <button className="btn btn-sm" aria-expanded={open} aria-controls="side" onClick={() => setOpen(!open)}>{open ? "Cerrar" : "Menú"}</button>
      </header>
      <aside id="side" className={`${open ? "block" : "hidden"} border-b border-line bg-panel p-4 lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col lg:border-b-0 lg:border-r`}>
        <Link href="/campus" className="mb-6 hidden lg:block"><Logo size={28} /></Link>
        <nav aria-label="Campus" className="flex-1 overflow-y-auto">{links}</nav>
        <div className="mt-4 border-t border-line pt-3 text-sm"><p className="truncate text-ink">{name}</p><p className="text-xs uppercase tracking-wider text-ink2">{role === "admin" ? "Administración" : role === "teacher" ? "Profesorado" : "Alumno"}</p>
          <button className="btn btn-sm mt-2 w-full" onClick={async () => { await call("/api/auth/logout", "POST", {}); router.push("/"); router.refresh(); }}>Salir</button></div>
      </aside>
    </>
  );
}
