import { redirect } from "next/navigation";
import { continueLesson, getCourse } from "@/lib/data";
import { hasCourseAccess, requirePageUser } from "@/lib/auth";
export default async function Continuar() {
  const user = await requirePageUser();
  const c = await getCourse();
  if (!c || !(await hasCourseAccess(user, c.id))) redirect("/campus");
  const id = await continueLesson(c.id, user.id);
  redirect(id ? `/campus/leccion/${id}` : "/campus/curso/pladur-desde-cero");
}
