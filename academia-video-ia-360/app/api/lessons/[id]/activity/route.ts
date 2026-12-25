import { api, body, intId } from "@/lib/api";
import { requireLessonAccess, submitActivity } from "@/lib/progress";
export const POST = api<{ id: string }>({}, async (req, user, { id }) => {
  const l = await requireLessonAccess(user!, intId(id));
  const b = await body(req);
  return submitActivity(user!.id, l, b.response);
});
