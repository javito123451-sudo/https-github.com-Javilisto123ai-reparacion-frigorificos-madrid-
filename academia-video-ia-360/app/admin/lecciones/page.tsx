import Link from "next/link";
import { q } from "@/lib/db";
import { PageHead } from "@/components/PageHead";
export default async function Page() {
  const rows = await q("SELECT l.id, l.title, l.status, l.updated_at, c.title AS course FROM lessons l JOIN courses c ON c.id=l.course_id ORDER BY c.position, l.position");
  return (<><PageHead kicker="Administración" title="Lecciones">Edita título, objetivos, texto y vídeo. Los cambios se ven al instante en el campus del alumno.</PageHead>
    <ul className="divide-y divide-line border border-line bg-panel">{rows.map((r) => <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 p-3"><span><span className="text-xs text-ink2">{r.course} · </span>{r.title}</span><span className="flex items-center gap-2"><span className={`chip ${r.status === "developed" ? "chip-ok" : ""}`}>{r.status === "developed" ? "Producida" : "Pendiente"}</span><Link className="btn btn-sm" href={`/admin/lecciones/${r.id}`}>Editar</Link></span></li>)}</ul></>);
}
