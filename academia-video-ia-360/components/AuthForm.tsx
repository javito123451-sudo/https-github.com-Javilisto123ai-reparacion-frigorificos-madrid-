"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { call } from "@/lib/client";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const r = useRouter();
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    const res = await call(`/api/auth/${mode}`, "POST", mode === "login" ? { email: f.email, password: f.password } : f);
    if (res.ok) { r.push("/campus"); r.refresh(); } else { setErr(res.data.error ?? "Error"); setBusy(false); }
  }
  return (
    <form onSubmit={submit} className="panel vf mx-auto w-full max-w-md space-y-4 p-6" noValidate>
      <h1 className="text-2xl font-bold">{mode === "login" ? "Entrar al campus" : "Crea tu cuenta de alumno"}</h1>
      {mode === "register" && <div><label className="lbl" htmlFor="name">Nombre</label><input id="name" className="field" autoComplete="name" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>}
      <div><label className="lbl" htmlFor="email">Correo electrónico</label><input id="email" type="email" className="field" autoComplete="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
      <div><label className="lbl" htmlFor="password">Contraseña</label><input id="password" type="password" className="field" autoComplete={mode === "login" ? "current-password" : "new-password"} required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        {mode === "register" && <p className="mt-1 text-xs text-ink2">Mínimo 8 caracteres, con letras y números.</p>}</div>
      {err && <p role="alert" className="text-sm text-coral" data-testid="auth-error">{err}</p>}
      <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Un momento…" : mode === "login" ? "Entrar" : "Crear cuenta"}</button>
      <p className="text-center text-sm text-ink2">{mode === "login" ? <>¿Aún no tienes cuenta? <Link className="text-cyan underline" href="/registro">Regístrate</Link></> : <>¿Ya tienes cuenta? <Link className="text-cyan underline" href="/entrar">Entra</Link></>}</p>
    </form>
  );
}
