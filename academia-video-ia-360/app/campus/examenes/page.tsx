import Link from "next/link";
import { getUser } from "@/lib/session";
import { coursesWithProgress } from "@/lib/data";
import { q } from "@/lib/db";
import { PageHead } from "@/components/PageHead";

export const metadata = { title: "Exámenes" };
export default async function Page() {
  const u = (await getUser())!;
  const cs = await coursesWithProgress(u.id);
  const attempts = await q("SELECT a.score::float AS score, a.passed, a.created_at, l.title FROM exam_attempts a JOIN lessons l ON l.id=a.lesson_id WHERE a.user_id=$1 ORDER BY a.created_at DESC LIMIT 15", [u.id]);
  return (
    <>
      <PageHead kicker="Exámenes" title="Tus exámenes">Cada lección desarrollada tiene su examen. Se aprueba con 7 o más y la nota la calcula siempre el servidor.</PageHead>
      <ul className="space-y-2">{cs.flatMap((c) => c.lessons).map((l: any) => (
        <li key={l.id} className="panel flex flex-wrap items-center justify-between gap-2 p-3"><span>{l.title}</span>
          {l.status === "developed" ? <span className="flex items-center gap-3"><span className="chip">{l.best_exam === null ? "Sin intentos" : `Mejor nota: ${Number(l.best_exam).toLocaleString("es-ES", { minimumFractionDigits: 1 })}`}</span><Link className="btn btn-sm btn-primary" href={`/campus/examen/${l.slug}`}>{l.best_exam === null ? "Hacer examen" : "Repetir"}</Link></span> : <span className="chip">Pendiente de producción</span>}</li>))}</ul>
      <h2 className="mb-2 mt-8 text-xl font-semibold">Historial</h2>
      {attempts.length === 0 ? <p className="text-ink2">Aún no has hecho ningún examen.</p> : <ul className="divide-y divide-line border border-line bg-panel">{attempts.map((a, i) => <li key={i} className="flex justify-between p-3 text-sm"><span>{a.title} · {new Date(a.created_at).toLocaleString("es-ES")}</span><span className={a.passed ? "text-ok" : "text-coral"}>{Number(a.score).toLocaleString("es-ES", { minimumFractionDigits: 1 })} · {a.passed ? "Aprobado" : "No aprobado"}</span></li>)}</ul>}
    </>
  );
}
