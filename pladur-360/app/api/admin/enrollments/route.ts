import { z } from "zod";
import { api, body, json } from "@/lib/http";
import { audit } from "@/lib/auth";
import { one } from "@/lib/db";
const schema = z.object({ email: z.string().trim().toLowerCase().email(), courseId: z.number().int().positive() });
export const POST = api(["administrador"], async (req, { user }) => {
  const d = await body(req, schema);
  const u = await one<{ id: number }>("SELECT id FROM users WHERE email=$1", [d.email]);
  await one(`INSERT INTO enrollments(user_id,email,course_id,status,source) VALUES($1,$2,$3,'activa','manual')
    ON CONFLICT (email,course_id) DO UPDATE SET status='activa', updated_at=now() RETURNING id`, [u?.id ?? null, d.email, d.courseId]);
  await audit(user!.id, "enrollment.grant", d);
  return json({ ok: true }, 201);
});
