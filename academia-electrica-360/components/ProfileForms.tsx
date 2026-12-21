"use client";
import { useActionState } from "react";
import { updateProfileAction, changePasswordAction, type FormState } from "@/app/actions/auth";
import { Avatar, AVATARS } from "@/components/ui";

const init: FormState = {};
export function ProfileForms({ user }: { user: { name: string; email: string; level: string; avatar: string; role: string } }) {
  const [s, a, p] = useActionState(updateProfileAction, init);
  const [s2, a2, p2] = useActionState(changePasswordAction, init);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form action={a} className="card space-y-4">
        <h2 className="text-lg font-bold text-navy">Datos personales</h2>
        <div><label className="label">Correo (no editable)</label><input className="input bg-navy-50" value={user.email} readOnly /></div>
        <div><label className="label" htmlFor="name">Nombre</label><input id="name" name="name" defaultValue={user.name} required className="input" /></div>
        <div><label className="label" htmlFor="level">Nivel de conocimientos</label><select id="level" name="level" defaultValue={user.level} className="input"><option value="principiante">Principiante</option><option value="intermedio">Intermedio</option><option value="profesional">Profesional</option></select></div>
        <fieldset><legend className="label">Avatar</legend><div className="flex flex-wrap gap-2">{AVATARS.map((v) => (
          <label key={v} className="cursor-pointer rounded-full has-[:checked]:ring-4 has-[:checked]:ring-gold"><input type="radio" name="avatar" value={v} defaultChecked={user.avatar === v} className="sr-only" /><Avatar name={v} avatar={v} size={46} /></label>))}</div></fieldset>
        {s.error && <p role="alert" className="text-sm text-bad">{s.error}</p>}{s.ok && <p role="status" className="text-sm text-ok">{s.ok}</p>}
        <button className="btn-primary" disabled={p}>Guardar cambios</button>
        <p className="text-xs text-slate">Tu rol ({user.role}) no puede modificarse desde aquí.</p>
      </form>
      <form action={a2} className="card space-y-4 self-start">
        <h2 className="text-lg font-bold text-navy">Cambiar contraseña</h2>
        <div><label className="label" htmlFor="current">Contraseña actual</label><input id="current" name="current" type="password" autoComplete="current-password" required className="input" /></div>
        <div><label className="label" htmlFor="next">Nueva contraseña</label><input id="next" name="next" type="password" autoComplete="new-password" required minLength={10} className="input" /><p className="mt-1 text-xs text-slate">Mínimo 10 caracteres con letras y números. Se cerrarán todas tus sesiones.</p></div>
        {s2.error && <p role="alert" className="text-sm text-bad">{s2.error}</p>}
        <button className="btn-ghost" disabled={p2}>Cambiar contraseña</button>
      </form>
    </div>
  );
}
