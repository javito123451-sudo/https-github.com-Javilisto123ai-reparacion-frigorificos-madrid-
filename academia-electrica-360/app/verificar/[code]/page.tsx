import Link from "next/link";
import { one } from "@/lib/db";
import { Logo, fmtDate } from "@/components/ui";

export const metadata = { title: "Verificar certificado", robots: { index: false } };

/** Verificación pública mínima: solo confirma validez, curso y fecha; el nombre se muestra abreviado para proteger la privacidad. */
export default async function Verificar({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const c = /^[A-Z0-9-]{8,24}$/.test(code) ? await one<any>(`SELECT ce.code,ce.scope,ce.issued_at,ce.revoked_at,u.name,c.title AS course,l.title AS lesson FROM certificates ce JOIN users u ON u.id=ce.user_id JOIN courses c ON c.id=ce.course_id LEFT JOIN lessons l ON l.id=ce.lesson_id WHERE ce.code=$1`, [code]) : null;
  const short = c ? c.name.split(" ").map((p: string, i: number) => (i === 0 ? p : p[0] + ".")).join(" ") : "";
  return (
    <main id="contenido" className="mx-auto max-w-xl p-6"><Link href="/"><Logo height={38} /></Link>
      <h1 className="mt-8 text-2xl font-extrabold text-navy">Verificación de certificado</h1>
      {!c ? <p className="card mt-4 border-bad/30 text-bad">No existe ningún certificado con ese código.</p> :
        <div className={`card mt-4 ${c.revoked_at ? "border-bad/30" : "border-ok/40"}`}><p className={`font-bold ${c.revoked_at ? "text-bad" : "text-ok"}`}>{c.revoked_at ? "Certificado REVOCADO" : "Certificado válido"}</p>
          <dl className="mt-3 space-y-1 text-sm"><div><dt className="inline text-slate">Titular: </dt><dd className="inline font-semibold">{short}</dd></div><div><dt className="inline text-slate">Formación: </dt><dd className="inline font-semibold">{c.scope === "course" ? c.course : `${c.lesson} (${c.course})`}</dd></div><div><dt className="inline text-slate">Emitido: </dt><dd className="inline">{fmtDate(c.issued_at)}</dd></div><div><dt className="inline text-slate">Código: </dt><dd className="inline">{c.code}</dd></div></dl>
          <p className="mt-3 text-xs text-slate">Certificado privado de finalización de formación teórica. No es un título oficial ni habilita para trabajar en instalaciones eléctricas.</p></div>}
    </main>
  );
}
