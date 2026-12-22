import { api, body, intId } from "@/lib/api";
import { examQuestions, requireLessonAccess, submitExam } from "@/lib/progress";
export const GET = api<{ id: string }>({}, async (_r, user, { id }) => {
  const l = await requireLessonAccess(user!, intId(id));
  return { questions: await examQuestions(l.id) };
});
export const POST = api<{ id: string }>({}, async (req, user, { id }) => {
  const l = await requireLessonAccess(user!, intId(id));
  const b = await body(req);
  return submitExam(user!.id, l.id, b.answers ?? {});
});
