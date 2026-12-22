import { api, intId } from "@/lib/api";
import { completeLesson, requireLessonAccess } from "@/lib/progress";
export const POST = api<{ id: string }>({}, async (_r, user, { id }) => {
  const l = await requireLessonAccess(user!, intId(id));
  await completeLesson(user!.id, l.id);
  return { ok: true };
});
