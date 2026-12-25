import { api, intId } from "@/lib/api";
import { openLesson, requireLessonAccess } from "@/lib/progress";
export const POST = api<{ id: string }>({}, async (_r, user, { id }) => {
  const l = await requireLessonAccess(user!, intId(id));
  await openLesson(user!.id, l.id);
  return { ok: true };
});
