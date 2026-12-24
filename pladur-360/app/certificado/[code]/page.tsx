import { notFound } from "next/navigation";
import { requirePageUser } from "@/lib/auth";
import { one } from "@/lib/db";
import { Logo, Isotipo } from "@/components/brand/Brand";
import PrintButton from "@/components/PrintButton";
export const dynamic = "force-dynamic";
export default async function Cert({ params }: { params: Promise<{ code: string }> }) {
  const user = await requirePageUser();
  const { code } = await params;
  const c = await one<any>(`SELECT c.*,u.name,m.title,m.position FROM certificates c JOIN users u ON u.id=c.user_id JOIN modules m ON m.id=c.module_id WHERE c.code=$1`, [code]);
  if (!c || c.revoked) notFound();
  if (c.user_id !== user.id && user.role === "alumno") notFound();
  return (
    <div className="min-h-screen bg-slate-200 p-4">
      <div className="no-print mx-auto mb-3 flex max-w-4xl justify-end"><PrintButton /></div>
      <div className="mx-auto max-w-4xl border-[10px] border-[#182B3A] bg-white p-10 text-center shadow-xl" style={{ aspectRatio: "1.414" }} data-testid="certificate">
        <div className="flex justify-center"><Logo height={56} /></div>
        <p className="mt-8 text-sm font-bold uppercase tracking-[0.3em] text-[#d9811c]">Certificado privado de finalización</p>
        <p className="mt-6 text-slate-600">PLADUR 360 certifica que</p>
        <p className="my-3 text-4xl font-extrabold text-[#182B3A]">{c.name}</p>
        <p className="text-slate-600">ha completado la formación</p>
        <p className="mt-2 text-2xl font-extrabold">Módulo {c.position} · {c.title}</p>
        <p className="mt-1 text-slate-600">del curso «PLADUR desde cero», con una calificación del examen final de <b>{Number(c.score_pct)}%</b>.</p>
        <div className="mt-8 flex items-end justify-between px-8 text-left text-sm">
          <div><p className="font-bold">Fecha de emisión</p><p>{new Date(c.issued_at).toLocaleDateString("es-ES", { dateStyle: "long" })}</p></div>
          <Isotipo size={64} />
          <div className="text-right"><p className="font-bold">Código de verificación</p><p className="font-mono">{c.code}</p></div>
        </div>
        <p className="mt-6 text-xs text-slate-500">Certificado privado de finalización de formación. No constituye título oficial ni acredita competencia profesional reglada. Verificación: /verificar/{c.code}</p>
      </div>
    </div>
  );
}
