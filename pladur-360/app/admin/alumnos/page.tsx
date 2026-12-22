import { query } from "@/lib/db";
import { requirePageUser } from "@/lib/auth";
import UsersAdmin from "@/components/admin/UsersAdmin";
export const metadata = { title: "Alumnos y matrículas" };
export default async function Alumnos() {
  const me = await requirePageUser(["administrador"]);
  const users = await query<any>(`SELECT u.id,u.name,u.email,u.role,u.active,u.created_at,
    (SELECT count(*) FROM lesson_progress p WHERE p.user_id=u.id AND p.completed) lecciones FROM users u ORDER BY u.id`);
  const enr = await query<any>("SELECT e.id,e.email,e.status,e.source,e.created_at,c.title FROM enrollments e JOIN courses c ON c.id=e.course_id ORDER BY e.id DESC LIMIT 100");
  const course = (await query<any>("SELECT id FROM courses LIMIT 1"))[0];
  return (<div className="mx-auto max-w-6xl space-y-4"><h1 className="text-3xl font-extrabold">Alumnos y matrículas</h1><UsersAdmin users={users} enrollments={enr} courseId={course.id} meId={me.id} /></div>);
}
