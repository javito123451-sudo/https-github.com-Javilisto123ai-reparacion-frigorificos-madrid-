import { query } from "@/lib/db";
import { requirePageUser } from "@/lib/auth";
import CertAdmin from "@/components/admin/CertAdmin";
export const metadata = { title: "Certificados emitidos" };
export default async function Certs() {
  await requirePageUser(["administrador"]);
  const rows = await query<any>(`SELECT c.id,c.code,c.score_pct,c.issued_at,c.revoked,u.name,u.email,m.title FROM certificates c JOIN users u ON u.id=c.user_id JOIN modules m ON m.id=c.module_id ORDER BY c.issued_at DESC`);
  return (<div className="mx-auto max-w-5xl space-y-4"><h1 className="text-3xl font-extrabold">Certificados emitidos</h1><CertAdmin rows={rows} /></div>);
}
