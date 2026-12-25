import { getUser } from "@/lib/session";
import { q, q1 } from "@/lib/db";
import { summary } from "@/lib/data";
import { certificateStatus } from "@/lib/progress";
import { PageHead } from "@/components/PageHead";

export const metadata = { title: "Mi progreso" };
export const dynamic = "force-dynamic";
export default async function Page() {
  const u = (await getUser())!;
  const s = await summary(u.id);
  const course = s.courses.find((c) => c.status === "active")!;
  const cert = await certificateStatus(u.id, course.id);
  const acts = await q1("SELECT count(*)::int AS n FROM activity_attempts WHERE user_id=$1", [u.id]);
  const exams = await q("SELECT a.score::float AS score, a.passed, a.created_at FROM exam_attempts a WHERE user_id=$1 ORDER BY created_at DESC LIMIT 5", [u.id]);
  return (
    <>
      <PageHead kicker="Mi progreso" title="Tu progreso">Todo se guarda en la base de datos: puedes cerrar la sesión y seguir donde lo dejaste.</PageHead>
      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        {[["Lecciones", `${s.done}/${s.developed}`], ["Ruleta", `${s.stats.points} pts`], ["Rango", s.rank.name], ["Mejor racha", String(s.stats.best_streak)]].map(([k, v]) => <div key={k} className="panel p-4"><p className="text-xs uppercase text-ink2">{k}</p><p className="font-display text-3xl text-cyan" data-testid={`prog-${k}`}>{v}</p></div>)}
      </div>
      <h2 className="mb-2 text-xl font-semibold">Lecciones desarrolladas</h2>
      <ul className="mb-6 space-y-2">{cert.lessons.map((l) => <li key={l.lessonId} className="panel p-4"><p className="font-semibold">{l.title}</p>
        <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-3"><li className={l.activity ? "text-ok" : "text-ink2"}>{l.activity ? "✓" : "○"} Actividad superada</li><li className={l.completed ? "text-ok" : "text-ink2"}>{l.completed ? "✓" : "○"} Lección completada</li><li className={l.exam ? "text-ok" : "text-ink2"}>{l.exam ? "✓" : "○"} Examen ≥ 7 {l.bestScore !== null && `(mejor: ${l.bestScore.toLocaleString("es-ES", { minimumFractionDigits: 1 })})`}</li></ul></li>)}</ul>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="panel p-4"><h2 className="font-semibold">Laboratorio</h2><p className={cert.lab ? "text-ok" : "text-ink2"}>{cert.lab ? "✓ Reto del constructor conseguido" : "○ Reto del constructor pendiente"}</p><p className="text-sm text-ink2">Actividades intentadas: {acts?.n ?? 0}</p></div>
        <div className="panel p-4"><h2 className="font-semibold">Últimos exámenes</h2>{exams.length === 0 ? <p className="text-ink2">Sin intentos todavía.</p> : <ul className="text-sm">{exams.map((e, i) => <li key={i}>{Number(e.score).toLocaleString("es-ES", { minimumFractionDigits: 1 })} · {e.passed ? "aprobado" : "no aprobado"} · {new Date(e.created_at).toLocaleDateString("es-ES")}</li>)}</ul>}</div>
      </div>
    </>
  );
}
