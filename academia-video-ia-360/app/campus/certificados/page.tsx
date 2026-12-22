import Link from "next/link";
import { getUser } from "@/lib/session";
import { q, q1 } from "@/lib/db";
import { certificateStatus } from "@/lib/progress";
import { PageHead } from "@/components/PageHead";
import { IssueCertificate } from "@/components/IssueCertificate";

export const metadata = { title: "Certificados" };
export const dynamic = "force-dynamic";
export default async function Page() {
  const u = (await getUser())!;
  const course = (await q1("SELECT id, title FROM courses WHERE status='active' ORDER BY position LIMIT 1"))!;
  const st = await certificateStatus(u.id, course.id);
  const all = await q("SELECT code, issued_at FROM certificates WHERE user_id=$1", [u.id]);
  const Row = ({ ok, children }: { ok: boolean; children: React.ReactNode }) => <li className={ok ? "text-ok" : "text-ink2"}>{ok ? "✓" : "○"} {children}</li>;
  return (
    <>
      <PageHead kicker="Certificados" title="Certificado privado">Se emite solo cuando el servidor comprueba los cuatro criterios. Es un certificado privado y <b className="text-ink">sin validez oficial</b>. La ruleta es voluntaria y no cuenta.</PageHead>
      <div className="panel vf p-5">
        <h2 className="mb-2 text-lg font-semibold">{course.title}</h2>
        <ul className="space-y-1" data-testid="criteria">
          <Row ok={st.lessons.length > 0 && st.lessons.every((l) => l.completed)}>Lecciones completadas ({st.lessons.filter((l) => l.completed).length}/{st.lessons.length})</Row>
          <Row ok={st.lessons.length > 0 && st.lessons.every((l) => l.activity)}>Actividades superadas ({st.lessons.filter((l) => l.activity).length}/{st.lessons.length})</Row>
          <Row ok={st.lab}>Reto del laboratorio conseguido</Row>
          <Row ok={st.lessons.length > 0 && st.lessons.every((l) => l.exam)}>Examen con 7 o más ({st.lessons.filter((l) => l.exam).length}/{st.lessons.length})</Row>
        </ul>
        <p className="mt-3 text-xs text-ink2">Los criterios se calculan con las lecciones ya producidas. Abrir una lección no cuenta como completarla.</p>
        <div className="mt-4">{all.length ? <Link className="btn btn-primary" href={`/certificado/${all[0].code}`}>Ver mi certificado</Link> : <IssueCertificate eligible={st.eligible} />}</div>
      </div>
    </>
  );
}
