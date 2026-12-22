import { api, body } from "@/lib/api";
import { q1 } from "@/lib/db";
import { checkChallenge } from "@/lib/admin-checks";

export const POST = api({ roles: ["admin", "teacher"] }, async (req) => {
  const c = checkChallenge(await body(req));
  const r = await q1("INSERT INTO challenges (type, prompt, data, explanation, active) VALUES ($1,$2,$3,$4,$5) RETURNING id", [c.type, c.prompt, JSON.stringify(c.data), c.explanation, c.active]);
  return { id: r!.id };
});
