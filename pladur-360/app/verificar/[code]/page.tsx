import { one } from "@/lib/db";
import { Logo } from "@/components/brand/Brand";
export const dynamic = "force-dynamic";
export default async function Verificar({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const c = await one<any>(`SELECT c.issued_at,c.revoked,c.score_pct,u.name,m.title,m.position FROM certificates c JOIN users u ON u.id=c.user_id JOIN modules m ON m.id=c.module_id WHERE c.code=$1`, [code]);
  const initials = c ? c.name.split(" ").map((p: string, i: number) => (i === 0 ? p : p[0] + ".")).join(" ") : "";
  return (
    <main id="main" className="grid min-h-screen place-items-center bg-[#182B3A] p-4"><div className="card max-w-md text-center"><div className="flex justify-center"><Logo height={40} /></div>
      {c && !c.revoked ? (<><p className="mt-4 text-2xl font-extrabold text-emerald-700" data-testid="verify-ok">✔ Certificado válido</p><p className="mt-2">{initials} completó el Módulo {c.position}: {c.title}.</p><p className="text-sm text-slate-600">Emitido el {new Date(c.issued_at).toLocaleDateString("es-ES")} · Certificado privado de finalización, no título oficial.</p></>) : (<p className="mt-4 text-xl font-extrabold text-red-700">Certificado no encontrado o revocado</p>)}</div></main>
  );
}
