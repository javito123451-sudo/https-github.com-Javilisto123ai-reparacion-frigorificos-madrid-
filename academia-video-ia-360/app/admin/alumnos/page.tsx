import { q } from "@/lib/db";
import { getUser } from "@/lib/session";
import { PageHead } from "@/components/PageHead";
import { UserAdmin } from "@/components/admin/UserAdmin";
export default async function Page() {
  const me = (await getUser())!;
  const rows = await q(`SELECT u.id, u.name, u.email, u.role, u.is_demo,
    (SELECT count(*) FROM lesson_progress p WHERE p.user_id=u.id AND p.completed_at IS NOT NULL)::int AS done,
    (SELECT max(score)::float FROM exam_attempts a WHERE a.user_id=u.id) AS best,
    (SELECT points FROM user_stats s WHERE s.user_id=u.id) AS points,
    EXISTS(SELECT 1 FROM enrollments e WHERE e.user_id=u.id) AS enrolled,
    EXISTS(SELECT 1 FROM certificates c WHERE c.user_id=u.id) AS cert
    FROM users u ORDER BY u.created_at DESC`);
  return (<><PageHead kicker="Administración" title="Usuarios">Las notas y los certificados son de solo lectura: se generan en el servidor y nadie puede editarlos desde aquí.{me.role !== "admin" && " Los cambios de rol y accesos solo los hace la administración."}</PageHead><UserAdmin rows={rows as any} canEdit={me.role === "admin"} meId={me.id} /></>);
}
