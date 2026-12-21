import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { q, one } from "@/lib/db";
import { PageHeader, Stat, fmtDate } from "@/components/ui";
import { setEnrollmentAction } from "@/app/actions/admin";

export default async function Alumno({ params }: { params: Promise<{ id: string }> }) {
  const me = await requirePermission("students.read");
  const { id } = await params;
  const u = await one<any>("SELECT id,name,email,level,active,is_demo,created_at FROM users WHERE id=$1 AND role='alumno'", [Number(id) || 0]);
  if (!u) notFound();
  const enr = await q<any>("SELECT e.*, c.title FROM enrollments e JOIN courses c ON c.id=e.course_id WHERE e.user_id=$1", [u.id]);
  const courses = await q<any>("SELECT id,title FROM courses ORDER BY id");
  const prog = await q<any>(`SELECT l.title,p.class_viewed,p.notes_read,p.completed_at,p.seconds_spent FROM lesson_progress p JOIN lessons l ON l.id=p.lesson_id WHERE p.user_id=$1 ORDER BY l.id`, [u.id]);
  const att = await q<any>(`SELECT a.id,a.percent,a.score,a.max_score,a.passed,a.created_at,z.title FROM attempts a JOIN quizzes z ON z.id=a.quiz_id WHERE a.user_id=$1 ORDER BY a.created_at DESC`, [u.id]);
  const certs = await q<any>("SELECT code,scope,issued_at,revoked_at FROM certificates WHERE user_id=$1", [u.id]);
  const xp = (await one<{ s: number }>("SELECT COALESCE(sum(amount),0)::int AS s FROM xp_events WHERE user_id=$1", [u.id]))!.s;
  const challenges = (await q<any>("SELECT challenge FROM lab_challenges WHERE user_id=$1", [u.id])).map((c) => c.challenge);
  return (
    <div className="space-y-6">
      <PageHeader title={u.name} subtitle={`${u.email} · nivel ${u.level} · alta ${fmtDate(u.created_at)}${u.is_demo ? " · cuenta DEMO ficticia" : ""}`} />
      <div className="grid gap-4 sm:grid-cols-3"><Stat icon="star" label="XP" value={xp} /><Stat icon="exam" label="Intentos" value={att.length} /><Stat icon="flask" label="Retos de laboratorio" value={`${challenges.length}/6`} /></div>
      <section><h2 className="mb-2 text-lg font-bold text-navy">Matrículas</h2>
        <ul className="space-y-2">{courses.map((c: any) => { const e = enr.find((x: any) => x.course_id === c.id); return (
          <li key={c.id} className="card flex flex-wrap items-center justify-between gap-2 !py-3 text-sm"><span><strong className="text-navy">{c.title}</strong> · {e ? `${e.status === "active" ? "Activa" : "Revocada"} (origen: ${e.source})` : "Sin matrícula"}</span>
            {can(me.role, "users.manage") && <form action={setEnrollmentAction}><input type="hidden" name="user_id" value={u.id} /><input type="hidden" name="course_id" value={c.id} /><input type="hidden" name="op" value={e?.status === "active" ? "revoke" : "grant"} /><button className={e?.status === "active" ? "btn-danger !py-1" : "btn-ghost !py-1"}>{e?.status === "active" ? "Desactivar acceso" : "Activar acceso"}</button></form>}</li>); })}</ul></section>
      <section><h2 className="mb-2 text-lg font-bold text-navy">Progreso por lección</h2>
        <div className="card overflow-x-auto !p-0"><table className="w-full text-sm"><thead className="bg-navy-50 text-left text-navy"><tr><th className="p-3">Lección</th><th className="p-3">Clase vista</th><th className="p-3">Apuntes</th><th className="p-3">Tiempo</th><th className="p-3">Completada</th></tr></thead><tbody>{prog.map((p: any, i: number) => <tr key={i} className="border-t border-navy/10"><td className="p-3">{p.title}</td><td className="p-3">{p.class_viewed ? "Sí" : "No"}</td><td className="p-3">{p.notes_read ? "Sí" : "No"}</td><td className="p-3">{Math.round(p.seconds_spent / 60)} min</td><td className="p-3">{p.completed_at ? fmtDate(p.completed_at) : "—"}</td></tr>)}{prog.length === 0 && <tr><td className="p-3 text-slate" colSpan={5}>Sin actividad.</td></tr>}</tbody></table></div></section>
      <section><h2 className="mb-2 text-lg font-bold text-navy">Resultados de evaluaciones</h2>
        <div className="card overflow-x-auto !p-0"><table className="w-full text-sm"><thead className="bg-navy-50 text-left text-navy"><tr><th className="p-3">Evaluación</th><th className="p-3">Puntos</th><th className="p-3">Nota</th><th className="p-3">Resultado</th><th className="p-3">Fecha</th></tr></thead><tbody>{att.map((a: any) => <tr key={a.id} className="border-t border-navy/10"><td className="p-3">{a.title}</td><td className="p-3">{a.score}/{a.max_score}</td><td className="p-3 font-semibold">{Math.round(a.percent)} %</td><td className="p-3">{a.passed ? "Superado" : "No superado"}</td><td className="p-3 text-slate">{fmtDate(a.created_at, true)}</td></tr>)}{att.length === 0 && <tr><td className="p-3 text-slate" colSpan={5}>Sin intentos.</td></tr>}</tbody></table></div></section>
      <section><h2 className="mb-2 text-lg font-bold text-navy">Certificados</h2>{certs.length === 0 ? <p className="text-sm text-slate">Ninguno.</p> : <ul className="text-sm">{certs.map((c: any) => <li key={c.code}>{c.code} · {c.scope} · {fmtDate(c.issued_at)} {c.revoked_at && "· REVOCADO"}</li>)}</ul>}</section>
    </div>
  );
}
