"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { call } from "@/lib/client";
type U = { id: number; name: string; email: string; role: string; is_demo: boolean; done: number; best: number | null; points: number | null; enrolled: boolean; cert: boolean };
export function UserAdmin({ rows, canEdit, meId }: { rows: U[]; canEdit: boolean; meId: number }) {
  const r = useRouter(); const [msg, setMsg] = useState("");
  const act = async (id: number, body: object) => { const x = await call(`/api/admin/users/${id}`, "PUT", body); setMsg(x.ok ? "Guardado" : x.data.error ?? "Error"); r.refresh(); };
  return (
    <div className="overflow-x-auto"><p role="status" className="mb-2 text-sm text-ink2">{msg}</p>
      <table className="w-full min-w-[46rem] border-collapse text-sm"><thead><tr className="bg-panel2 text-left font-display text-cyan">{["Nombre", "Correo", "Rol", "Lecciones", "Mejor examen", "Puntos", "Acceso", "Cert."].map((h) => <th key={h} className="border border-line p-2">{h}</th>)}</tr></thead>
        <tbody>{rows.map((u) => <tr key={u.id}><td className="border border-line p-2">{u.name}{u.is_demo && <span className="chip chip-coral ml-1">ficticio</span>}</td><td className="border border-line p-2">{u.email}</td>
          <td className="border border-line p-2">{canEdit && u.id !== meId ? <select aria-label={`Rol de ${u.name}`} className="field !min-h-8 !py-1" value={u.role} onChange={(e) => act(u.id, { role: e.target.value })}><option value="student">Alumno</option><option value="teacher">Profesor</option><option value="admin">Admin</option></select> : u.role}</td>
          <td className="border border-line p-2">{u.done}</td><td className="border border-line p-2">{u.best !== null ? Number(u.best).toLocaleString("es-ES", { minimumFractionDigits: 1 }) : "—"}</td><td className="border border-line p-2">{u.points ?? 0}</td>
          <td className="border border-line p-2">{u.enrolled ? "Sí" : canEdit ? <button className="btn btn-sm" onClick={() => act(u.id, { grantAccess: true })}>Dar acceso</button> : "No"}</td><td className="border border-line p-2">{u.cert ? "Sí" : "—"}</td></tr>)}</tbody></table></div>
  );
}
