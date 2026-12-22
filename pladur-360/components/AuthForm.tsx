"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AuthForm({ mode }: { mode: "login" | "registro" }) {
  const router = useRouter();
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(null); setBusy(true);
    const f = new FormData(e.currentTarget);
    const payload = Object.fromEntries(f.entries());
    const r = await fetch(`/api/auth/${mode === "login" ? "login" : "register"}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setErr(j.issues?.map((i: any) => i.message).join(" · ") || j.error || "No se pudo completar la operación"); return; }
    router.push("/campus"); router.refresh();
  }
  return (
    <form onSubmit={submit} className="card w-full max-w-md space-y-4" aria-label={mode === "login" ? "Iniciar sesión" : "Crear cuenta"}>
      <h1 className="text-2xl font-extrabold">{mode === "login" ? "Entrar al campus" : "Crear cuenta de alumno"}</h1>
      {mode === "registro" && (<div><label className="label" htmlFor="name">Nombre</label><input id="name" name="name" className="input" required minLength={2} autoComplete="name" /></div>)}
      <div><label className="label" htmlFor="email">Correo electrónico</label><input id="email" name="email" type="email" className="input" required autoComplete="email" /></div>
      <div><label className="label" htmlFor="password">Contraseña</label><input id="password" name="password" type="password" className="input" required minLength={mode === "registro" ? 10 : 1} autoComplete={mode === "login" ? "current-password" : "new-password"} />
        {mode === "registro" && <p className="mt-1 text-xs text-slate-500">Mínimo 10 caracteres, con letras y números.</p>}</div>
      {err && <p role="alert" className="rounded bg-red-50 p-2 text-sm font-semibold text-red-700">{err}</p>}
      <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Un momento…" : mode === "login" ? "Entrar" : "Crear cuenta"}</button>
      <p className="text-center text-sm text-slate-600">
        {mode === "login" ? (<>¿Aún no tienes cuenta? <Link className="font-bold underline" href="/registro">Regístrate</Link></>) : (<>¿Ya tienes cuenta? <Link className="font-bold underline" href="/login">Entra</Link></>)}
      </p>
    </form>
  );
}
