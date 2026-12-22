"use client";
import { useActionState } from "react";
import Link from "next/link";
import { loginAction, registerAction, requestResetAction, resetPasswordAction, type FormState } from "@/app/actions/auth";

const init: FormState = {};

export function LoginForm({ notice }: { notice?: string }) {
  const [s, action, pending] = useActionState(loginAction, init);
  return (
    <form action={action} className="space-y-4" noValidate>
      {notice && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-ok">{notice}</p>}
      <div><label className="label" htmlFor="email">Correo electrónico</label><input id="email" name="email" type="email" autoComplete="email" required className="input" /></div>
      <div><label className="label" htmlFor="password">Contraseña</label><input id="password" name="password" type="password" autoComplete="current-password" required className="input" /></div>
      {s.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-bad">{s.error}</p>}
      <button className="btn-primary w-full" disabled={pending}>{pending ? "Entrando…" : "Entrar al campus"}</button>
      <p className="text-center text-sm"><Link className="font-semibold text-navy underline" href="/recuperar">¿Has olvidado tu contraseña?</Link></p>
      <p className="text-center text-sm text-slate">¿Aún no tienes cuenta? <Link className="font-semibold text-navy underline" href="/registro">Regístrate</Link></p>
    </form>
  );
}

export function RegisterForm() {
  const [s, action, pending] = useActionState(registerAction, init);
  return (
    <form action={action} className="space-y-4" noValidate>
      <div><label className="label" htmlFor="name">Nombre y apellidos</label><input id="name" name="name" autoComplete="name" required minLength={2} className="input" /></div>
      <div><label className="label" htmlFor="email">Correo electrónico</label><input id="email" name="email" type="email" autoComplete="email" required className="input" /></div>
      <div><label className="label" htmlFor="password">Contraseña</label><input id="password" name="password" type="password" autoComplete="new-password" required minLength={10} className="input" aria-describedby="pwh" /><p id="pwh" className="mt-1 text-xs text-slate">Mínimo 10 caracteres, con letras y números.</p></div>
      <fieldset>
        <legend className="label">¿Cuál es tu nivel de conocimientos?</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {[["principiante", "Principiante", "Parto de cero"], ["intermedio", "Intermedio", "Conozco lo básico"], ["profesional", "Profesional", "Trabajo con electricidad"]].map(([v, t, d], i) => (
            <label key={v} className="flex cursor-pointer flex-col rounded-lg border border-navy/20 bg-white p-3 text-sm has-[:checked]:border-navy has-[:checked]:bg-navy-50">
              <span className="flex items-center gap-2 font-semibold text-navy"><input type="radio" name="level" value={v} defaultChecked={i === 0} /> {t}</span><span className="text-xs text-slate">{d}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="terms" required className="mt-1" /><span>Acepto la <Link href="/privacidad" className="underline" target="_blank">política de privacidad</Link> y las <Link href="/condiciones" className="underline" target="_blank">condiciones</Link>, y entiendo que la formación es teórica y no habilita para trabajar en instalaciones eléctricas.</span></label>
      {s.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-bad">{s.error}</p>}
      <button className="btn-primary w-full" disabled={pending}>{pending ? "Creando cuenta…" : "Crear mi cuenta"}</button>
      <p className="text-center text-sm text-slate">¿Ya tienes cuenta? <Link className="font-semibold text-navy underline" href="/login">Inicia sesión</Link></p>
    </form>
  );
}

export function RequestResetForm() {
  const [s, action, pending] = useActionState(requestResetAction, init);
  return (
    <form action={action} className="space-y-4" noValidate>
      <div><label className="label" htmlFor="email">Correo electrónico de tu cuenta</label><input id="email" name="email" type="email" autoComplete="email" required className="input" /></div>
      {s.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-bad">{s.error}</p>}
      {s.ok && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-ok">{s.ok}</p>}
      <button className="btn-primary w-full" disabled={pending}>{pending ? "Enviando…" : "Enviarme el enlace"}</button>
      <p className="text-center text-sm"><Link className="font-semibold text-navy underline" href="/login">Volver a iniciar sesión</Link></p>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [s, action, pending] = useActionState(resetPasswordAction, init);
  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="token" value={token} />
      <div><label className="label" htmlFor="password">Nueva contraseña</label><input id="password" name="password" type="password" autoComplete="new-password" required minLength={10} className="input" /><p className="mt-1 text-xs text-slate">Mínimo 10 caracteres, con letras y números.</p></div>
      <div><label className="label" htmlFor="confirm">Repite la contraseña</label><input id="confirm" name="confirm" type="password" autoComplete="new-password" required className="input" /></div>
      {s.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-bad">{s.error}</p>}
      <button className="btn-primary w-full" disabled={pending}>{pending ? "Guardando…" : "Guardar nueva contraseña"}</button>
    </form>
  );
}
