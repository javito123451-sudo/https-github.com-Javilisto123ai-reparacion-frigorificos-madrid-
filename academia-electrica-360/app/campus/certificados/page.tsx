import { requireUser } from "@/lib/auth";
import { isStaff } from "@/lib/permissions";
import { accessibleCourses } from "@/lib/access";
import { q } from "@/lib/db";
import { courseCertStatus, lessonState } from "@/lib/progress";
import { PageHeader, Notice, fmtDate } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { IssueButton } from "@/components/CertActions";

export const metadata = { title: "Certificados" };

export default async function Certificados() {
  const user = await requireUser();
  const staff = isStaff(user.role);
  const courses = await accessibleCourses(user);
  const certs = await q<any>(`SELECT ce.*, c.title AS course, l.title AS lesson FROM certificates ce JOIN courses c ON c.id=ce.course_id LEFT JOIN lessons l ON l.id=ce.lesson_id WHERE ce.user_id=$1 ORDER BY ce.issued_at DESC`, [user.id]);
  const lessons = await q<any>(`SELECT l.id,l.title,c.title AS course FROM lessons l JOIN modules m ON m.id=l.module_id JOIN courses c ON c.id=m.course_id WHERE c.id = ANY($1::int[]) AND l.status='published' ORDER BY m.position,l.position`, [courses.map((c: any) => c.id)]);
  const lessonRows = await Promise.all(lessons.map(async (l: any) => ({ ...l, st: await lessonState(user.id, l.id), cert: certs.find((c: any) => c.lesson_id === l.id && !c.revoked_at) })));
  const courseRows = await Promise.all(courses.map(async (c: any) => ({ ...c, status: await courseCertStatus(user.id, c.id), cert: certs.find((x: any) => x.scope === "course" && x.course_id === c.id && !x.revoked_at) })));
  return (
    <div className="space-y-8">
      <PageHeader title="Certificados" subtitle="Certificados privados de finalización. Se conceden solo al cumplir criterios verificados en el servidor." />
      <Notice tone="warn" title="Alcance de los certificados">Son certificados privados de una formación teórica. No son títulos oficiales, no acreditan un centro homologado y no habilitan para trabajar en instalaciones eléctricas.</Notice>
      {staff && <Notice>Los certificados se emiten a alumnos. Como personal docente puedes gestionarlos desde el panel de administración.</Notice>}
      <section><h2 className="mb-3 text-xl font-bold text-navy">Certificado de curso</h2>
        {courseRows.map((c: any) => (
          <div key={c.id} className="card"><div className="flex flex-wrap items-center justify-between gap-3"><div><div className="font-bold text-navy">{c.title}</div><p className="text-xs text-slate">Requisitos: todo el temario producido y completado + examen final aprobado (≥ {c.final_exam_pass_percent} %).</p></div>
            {c.cert ? <a className="btn-primary" href={`/api/certificates/${c.cert.code}`}><Icon name="download" size={16} />Descargar PDF</a> : !staff && c.status.eligible && <IssueButton scope="course" id={c.id} />}</div>
            {!c.cert && !c.status.eligible && <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate">{c.status.reasons.map((r: string) => <li key={r}>{r}</li>)}</ul>}</div>))}
      </section>
      <section><h2 className="mb-3 text-xl font-bold text-navy">Certificado por lección completada</h2>
        <div className="space-y-3">{lessonRows.map((l: any) => { const ok = !!l.st.completedAt; return (
          <div key={l.id} className="card"><div className="flex flex-wrap items-center justify-between gap-3"><div><div className="font-bold text-navy">{l.title}</div><p className="text-xs text-slate">{l.course}</p></div>
            {l.cert ? <a className="btn-primary" href={`/api/certificates/${l.cert.code}`}><Icon name="download" size={16} />Descargar PDF</a> : ok && !staff ? <IssueButton scope="lesson" id={l.id} /> : null}</div>
            {!l.cert && !ok && <ul className="mt-3 space-y-1 text-sm text-slate"><li>{l.st.classViewed ? "✓" : "○"} Recorrer la clase</li><li>{l.st.activityPassed && l.st.hasActivity ? "✓" : "○"} Superar la actividad</li><li>{l.st.examPassed ? "✓" : "○"} Aprobar el examen</li></ul>}</div>); })}</div></section>
      <section><h2 className="mb-3 text-xl font-bold text-navy">Mis certificados emitidos</h2>
        {certs.length === 0 ? <p className="text-sm text-slate">Aún no tienes certificados.</p> : <ul className="space-y-2">{certs.map((c: any) => <li key={c.id} className="card flex flex-wrap items-center justify-between gap-2 !py-3 text-sm"><div><strong className="text-navy">{c.scope === "course" ? c.course : c.lesson}</strong><div className="text-xs text-slate">Código {c.code} · {fmtDate(c.issued_at)} {c.revoked_at && <span className="font-semibold text-bad">· REVOCADO</span>}</div></div>{!c.revoked_at && <a className="btn-ghost" href={`/api/certificates/${c.code}`}>PDF</a>}</li>)}</ul>}</section>
    </div>
  );
}
