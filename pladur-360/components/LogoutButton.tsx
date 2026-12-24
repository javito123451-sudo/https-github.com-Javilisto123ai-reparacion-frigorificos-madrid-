"use client";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
export default function LogoutButton({ compact = false }: { compact?: boolean }) {
  const r = useRouter();
  return (
    <button className="inline-flex items-center gap-2 rounded-md px-2 py-1 text-sm font-semibold text-slate-200 hover:bg-white/10" onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); r.push("/"); r.refresh(); }}>
      <LogOut size={16} />{compact ? <span className="sr-only">Salir</span> : "Cerrar sesión"}
    </button>
  );
}
