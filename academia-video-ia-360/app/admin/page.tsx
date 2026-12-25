import { q1 } from "@/lib/db";
import { PageHead } from "@/components/PageHead";
export default async function Page() {
  const c = await q1(`SELECT (SELECT count(*) FROM users WHERE role='student')::int AS students, (SELECT count(*) FROM lessons WHERE status='developed')::int AS dev, (SELECT count(*) FROM lessons)::int AS lessons,
    (SELECT count(*) FROM challenges WHERE active)::int AS challenges, (SELECT count(*) FROM exam_attempts)::int AS exams, (SELECT count(*) FROM certificates)::int AS certs, (SELECT count(*) FROM tools)::int AS tools`);
  return (<><PageHead kicker="Administración" title="Resumen" />
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[["Alumnos", c!.students], ["Lecciones producidas", `${c!.dev}/${c!.lessons}`], ["Retos activos", c!.challenges], ["Exámenes hechos", c!.exams], ["Certificados", c!.certs], ["Herramientas", c!.tools]].map(([k, v]) => <div key={String(k)} className="panel p-4"><p className="text-xs uppercase text-ink2">{k}</p><p className="font-display text-3xl text-cyan">{v}</p></div>)}</div></>);
}
