import { requirePermission } from "@/lib/auth";
import { q } from "@/lib/db";
import { PageHeader } from "@/components/ui";
import { StaffForm } from "@/components/admin/Forms";
import { setUserRoleAction } from "@/app/actions/admin";

export const metadata = { title: "Usuarios y roles" };
export default async function Usuarios() {
  const me = await requirePermission("users.manage");
  const rows = await q<any>("SELECT id,name,email,role,active,is_demo FROM users ORDER BY role, id LIMIT 300");
  return (
    <div className="space-y-6">
      <PageHeader title="Usuarios y roles" subtitle="Solo los administradores pueden cambiar roles. Un alumno nunca puede modificar su rol, notas ni certificados." />
      <StaffForm />
      <div className="card overflow-x-auto !p-0"><table className="w-full text-sm"><thead className="bg-navy-50 text-left text-navy"><tr><th className="p-3">Usuario</th><th className="p-3">Rol</th><th className="p-3">Estado</th><th className="p-3"></th></tr></thead>
        <tbody>{rows.map((r: any) => <tr key={r.id} className="border-t border-navy/10"><td className="p-3"><div className="font-semibold text-navy">{r.name}{r.is_demo && <span className="chip ml-2 !bg-gold-100 !text-gold-700">demo</span>}</div><div className="text-xs text-slate">{r.email}</div></td>
          <td colSpan={3} className="p-3"><form action={setUserRoleAction} className="flex flex-wrap items-center gap-2"><input type="hidden" name="user_id" value={r.id} />
            <select name="role" defaultValue={r.role} className="input !w-36 !py-1" aria-label={`Rol de ${r.name}`}><option value="alumno">Alumno</option><option value="profesor">Profesor</option><option value="admin">Administrador</option></select>
            <select name="active" defaultValue={r.active ? "1" : "0"} className="input !w-32 !py-1" aria-label={`Estado de ${r.name}`}><option value="1">Activo</option><option value="0">Desactivado</option></select>
            <button className="btn-ghost !py-1" disabled={r.id === me.id}>Aplicar</button></form></td></tr>)}</tbody></table></div>
    </div>
  );
}
