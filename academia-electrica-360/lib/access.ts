import "server-only";
import { q } from "./db";
import { isStaff } from "./permissions";
import type { SessionUser } from "./auth";

/** Cursos a los que el usuario tiene acceso. El personal docente ve todos (vista previa). */
export async function accessibleCourses(user: SessionUser) {
  if (isStaff(user.role)) return q<any>("SELECT *, 'staff' AS source FROM courses ORDER BY id");
  return q<any>("SELECT c.*, e.source FROM enrollments e JOIN courses c ON c.id=e.course_id WHERE e.user_id=$1 AND e.status='active' AND c.published ORDER BY c.id", [user.id]);
}
