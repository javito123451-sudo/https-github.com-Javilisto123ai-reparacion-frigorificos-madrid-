"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function ProfileForm({ name }: { name: string }) {
  const r = useRouter(); const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget).entries()) as any;
    const body: any = { name: f.name }; if (f.newPassword) { body.newPassword = f.newPassword; body.currentPassword = f.currentPassword; }
    const x = await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); const j = await x.json();
    setMsg(x.ok ? { ok: true, t: "Cambios guardados." } : { ok: false, t: j.issues?.map((i: any) => i.message).join(" · ") || j.error }); if (x.ok) r.refresh();
  }
  return (<form onSubmit={save} className="card space-y-3"><div><label className="label" htmlFor="pn">Nombre</label><input id="pn" name="name" className="input" defaultValue={name} required minLength={2} /></div>
    <fieldset className="space-y-2 border-t pt-3"><legend className="font-bold">Cambiar contraseña (opcional)</legend><input name="currentPassword" type="password" className="input" placeholder="Contraseña actual" autoComplete="current-password" /><input name="newPassword" type="password" className="input" placeholder="Nueva contraseña (10+ caracteres, letras y números)" autoComplete="new-password" /></fieldset>
    {msg && <p role="status" className={msg.ok ? "text-emerald-700" : "text-red-700"}>{msg.t}</p>}<button className="btn btn-primary">Guardar</button></form>);
}
