import { requirePermission } from "@/lib/auth";
import { q } from "@/lib/db";
import { PageHeader, fmtDate } from "@/components/ui";

export const metadata = { title: "Registro de eventos" };
export default async function Auditoria() {
  await requirePermission("audit.read");
  const rows = await q<any>("SELECT a.*, u.email FROM audit_log a LEFT JOIN users u ON u.id=a.user_id ORDER BY a.id DESC LIMIT 150");
  return (<div className="space-y-4"><PageHeader title="Registro de eventos" subtitle="Acciones administrativas y de seguridad (inicios de sesión, cambios de contenido, roles y Hotmart)." />
    <div className="card overflow-x-auto !p-0"><table className="w-full text-xs"><thead className="bg-navy-50 text-left text-navy"><tr><th className="p-2">Fecha</th><th className="p-2">Usuario</th><th className="p-2">Acción</th><th className="p-2">Objetivo</th></tr></thead><tbody>{rows.map((r: any) => <tr key={r.id} className="border-t border-navy/10"><td className="p-2">{fmtDate(r.created_at, true)}</td><td className="p-2">{r.email ?? "sistema"}</td><td className="p-2 font-mono">{r.action}</td><td className="p-2">{r.target}</td></tr>)}</tbody></table></div></div>);
}
