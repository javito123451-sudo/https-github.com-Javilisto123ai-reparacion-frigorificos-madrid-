"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { call } from "@/lib/client";
export function ProfileForm({ name, email, role }: { name: string; email: string; role: string }) {
  const r = useRouter();
  const [n, setN] = useState(name); const [cur, setCur] = useState(""); const [nw, setNw] = useState(""); const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    const res = await call("/api/profile", "PATCH", { name: n, ...(nw ? { currentPassword: cur, newPassword: nw } : {}) });
    setMsg({ ok: res.ok, t: res.ok ? "Guardado" : res.data.error ?? "Error" }); if (res.ok) { setCur(""); setNw(""); r.refresh(); }
  }
  return (
    <form onSubmit={save} className="panel max-w-lg space-y-4 p-5">
      <div><label className="lbl">Correo (no editable)</label><input className="field opacity-70" value={email} disabled /></div>
      <div><label className="lbl">Rol</label><input className="field opacity-70" value={role === "admin" ? "Administración" : role === "teacher" ? "Profesorado" : "Alumno"} disabled /></div>
      <div><label className="lbl" htmlFor="pn">Nombre</label><input id="pn" className="field" value={n} onChange={(e) => setN(e.target.value)} /></div>
      <fieldset className="space-y-3 border border-line p-3"><legend className="px-1 text-sm text-ink2">Cambiar contraseña (opcional)</legend>
        <div><label className="lbl" htmlFor="pc">Contraseña actual</label><input id="pc" type="password" autoComplete="current-password" className="field" value={cur} onChange={(e) => setCur(e.target.value)} /></div>
        <div><label className="lbl" htmlFor="pw">Nueva contraseña</label><input id="pw" type="password" autoComplete="new-password" className="field" value={nw} onChange={(e) => setNw(e.target.value)} /></div></fieldset>
      <button className="btn btn-primary">Guardar</button>
      {msg && <p role="status" className={msg.ok ? "text-ok" : "text-coral"}>{msg.t}</p>}
    </form>
  );
}
