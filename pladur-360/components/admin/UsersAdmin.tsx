"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { call } from "./api";

export default function UsersAdmin({ users, enrollments, courseId, meId }: { users: any[]; enrollments: any[]; courseId: number; meId: number }) {
  const r = useRouter(); const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const done = (res: any, t = "Hecho.") => { setMsg({ ok: res.ok, t: res.ok ? t : res.data.error }); if (res.ok) r.refresh(); };
  return (
    <div className="space-y-6">
      {msg && <p role="status" data-testid="adm-msg" className={`rounded p-2 text-sm font-semibold ${msg.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"}`}>{msg.t}</p>}
      <section className="card overflow-x-auto"><h2 className="text-xl font-extrabold">Usuarios</h2>
        <table className="mt-2 w-full text-sm"><thead><tr className="border-b text-left"><th className="py-1">Nombre</th><th>Correo</th><th>Rol</th><th>Lecciones</th><th>Activo</th></tr></thead>
          <tbody>{users.map((u) => (<tr key={u.id} className="border-b border-slate-100"><td className="py-1.5">{u.name}</td><td>{u.email}</td>
            <td><select aria-label={`Rol de ${u.email}`} className="input w-auto py-1" value={u.role} disabled={u.id === meId} onChange={async (e) => done(await call("PATCH", `/api/admin/users/${u.id}`, { role: e.target.value }), "Rol actualizado.")}><option>alumno</option><option>profesor</option><option>administrador</option></select></td>
            <td>{u.lecciones}</td><td><input type="checkbox" aria-label={`Activo ${u.email}`} checked={u.active} disabled={u.id === meId} onChange={async (e) => done(await call("PATCH", `/api/admin/users/${u.id}`, { active: e.target.checked }))} /></td></tr>))}</tbody></table>
        <form className="mt-4 grid gap-2 md:grid-cols-5" onSubmit={async (e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget).entries()); done(await call("POST", "/api/admin/users", f), "Usuario creado."); }}>
          <input name="name" className="input" placeholder="Nombre" required /><input name="email" type="email" className="input" placeholder="Correo" required /><input name="password" type="password" className="input" placeholder="Contraseña (10+)" required minLength={10} />
          <select name="role" className="input" defaultValue="alumno"><option>alumno</option><option>profesor</option><option>administrador</option></select><button className="btn btn-dark">Crear usuario</button></form></section>
      <section className="card overflow-x-auto"><h2 className="text-xl font-extrabold">Matrículas</h2>
        <form className="mt-2 flex flex-wrap gap-2" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); done(await call("POST", "/api/admin/enrollments", { email: f.get("email"), courseId }), "Matrícula concedida."); }}>
          <input name="email" type="email" required className="input max-w-xs" placeholder="Correo del alumno" data-testid="enr-email" /><button className="btn btn-primary" data-testid="enr-grant">Conceder acceso manual</button></form>
        <table className="mt-3 w-full text-sm"><thead><tr className="border-b text-left"><th className="py-1">Correo</th><th>Origen</th><th>Estado</th><th></th></tr></thead>
          <tbody>{enrollments.map((e) => (<tr key={e.id} className="border-b border-slate-100"><td className="py-1.5">{e.email}</td><td>{e.source}</td><td><span className={`badge ${e.status === "activa" ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}`}>{e.status}</span></td>
            <td className="space-x-1 text-right">{e.status === "activa" ? <><button className="btn btn-ghost py-1" onClick={async () => done(await call("PATCH", `/api/admin/enrollments/${e.id}`, { status: "revocada" }), "Acceso revocado.")}>Revocar</button><button className="btn btn-ghost py-1" onClick={async () => done(await call("PATCH", `/api/admin/enrollments/${e.id}`, { status: "reembolsada" }), "Marcada como reembolsada.")}>Reembolso</button></> : <button className="btn btn-ghost py-1" onClick={async () => done(await call("PATCH", `/api/admin/enrollments/${e.id}`, { status: "activa" }), "Acceso reactivado.")}>Reactivar</button>}</td></tr>))}</tbody></table></section>
    </div>
  );
}
