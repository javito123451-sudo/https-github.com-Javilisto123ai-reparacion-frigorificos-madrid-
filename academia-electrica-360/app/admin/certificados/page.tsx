import { requirePermission } from "@/lib/auth";
import { q } from "@/lib/db";
import { PageHeader, fmtDate } from "@/components/ui";
import { revokeCertificateAction } from "@/app/actions/admin";

export const metadata = { title: "Certificados" };
export default async function AdminCerts() {
  await requirePermission("certificates.manage");
  const rows = await q<any>(`SELECT ce.*,u.name,c.title AS course,l.title AS lesson FROM certificates ce JOIN users u ON u.id=ce.user_id JOIN courses c ON c.id=ce.course_id LEFT JOIN lessons l ON l.id=ce.lesson_id ORDER BY ce.issued_at DESC`);
  return (
    <div className="space-y-4">
      <PageHeader title="Certificados" subtitle="Los certificados solo los emite el sistema al cumplirse los criterios. Aquí puedes consultarlos y revocarlos; no se pueden crear manualmente." />
      {rows.length === 0 ? <p className="text-sm text-slate">Todavía no se ha emitido ningún certificado.</p> :
        <div className="space-y-3">{rows.map((c: any) => <div key={c.id} className="card flex flex-wrap items-center justify-between gap-3 text-sm"><div><strong className="text-navy">{c.name}</strong> · {c.scope === "course" ? c.course : c.lesson}<div className="text-xs text-slate">{c.code} · {fmtDate(c.issued_at)} · nota {Math.round(c.final_percent)} % {c.revoked_at && <span className="font-bold text-bad">· REVOCADO: {c.revoked_reason}</span>}</div></div>
          {!c.revoked_at && <form action={revokeCertificateAction} className="flex gap-2"><input type="hidden" name="id" value={c.id} /><input name="reason" required minLength={3} placeholder="Motivo de la revocación" className="input !w-60" aria-label="Motivo" /><button className="btn-danger">Revocar</button></form>}</div>)}</div>}
    </div>
  );
}
