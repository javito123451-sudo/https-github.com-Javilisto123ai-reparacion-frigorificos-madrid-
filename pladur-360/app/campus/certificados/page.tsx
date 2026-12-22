import Link from "next/link";
import { requirePageUser } from "@/lib/auth";
import { query } from "@/lib/db";
import CertClaim from "@/components/CertClaim";
export const metadata = { title: "Certificados" };
export const dynamic = "force-dynamic";
export default async function Certificados() {
  const user = await requirePageUser();
  const certs = await query<any>(`SELECT c.id,c.code,c.score_pct,c.issued_at,c.revoked,m.title,m.position FROM certificates c JOIN modules m ON m.id=c.module_id WHERE c.user_id=$1 ORDER BY c.issued_at DESC`, [user.id]);
  const mods = await query<any>(`SELECT m.id,m.title,m.position,
      (SELECT count(*) FROM lessons l LEFT JOIN lesson_progress p ON p.lesson_id=l.id AND p.user_id=$1 WHERE l.module_id=m.id AND l.published AND COALESCE(p.completed,false)=false) pending,
      (SELECT max(score_pct) FROM quiz_attempts a WHERE a.user_id=$1 AND a.module_id=m.id AND a.scope='module_final' AND a.passed) exam
    FROM modules m WHERE m.status='disponible' ORDER BY m.position`, [user.id]);
  const have = new Set(certs.map((c: any) => c.position));
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="text-3xl font-extrabold">Certificados</h1>
      <p className="rounded-lg bg-slate-100 p-3 text-sm text-slate-700">Los certificados de PLADUR 360 son <b>privados de finalización de la formación</b>. No son títulos oficiales ni acreditan competencia profesional reglada.</p>
      {mods.map((m: any) => (<section key={m.id} className="card"><h2 className="font-extrabold">Módulo {m.position}: {m.title}</h2>
        {have.has(m.position) ? <p className="text-sm text-emerald-700">Certificado emitido ✔</p> : <CertClaim moduleId={m.id} pending={Number(m.pending)} exam={m.exam ? Number(m.exam) : null} />}</section>))}
      <section className="card"><h2 className="text-xl font-extrabold">Mis certificados</h2>
        {certs.length ? <ul className="mt-2 divide-y">{certs.map((c: any) => (<li key={c.id} className="flex items-center justify-between py-2"><span>Módulo {c.position}: {c.title} · {c.code} · {Number(c.score_pct)}% {c.revoked && <b className="text-red-700">(revocado)</b>}</span>{!c.revoked && <Link className="btn btn-dark py-1" href={`/certificado/${c.code}`}>Ver / imprimir</Link>}</li>))}</ul> : <p className="mt-2 text-sm text-slate-500">Todavía no tienes certificados.</p>}</section>
    </div>
  );
}
