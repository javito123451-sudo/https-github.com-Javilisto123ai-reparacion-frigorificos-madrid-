import { api, body, bad } from "@/lib/api";
import { answer } from "@/lib/roulette";
export const POST = api({}, async (req, user) => {
  const b = await body(req);
  if (!Number.isInteger(b.spinId)) throw bad("spinId no válido");
  return answer(user!.id, b.spinId, b.response);
});
