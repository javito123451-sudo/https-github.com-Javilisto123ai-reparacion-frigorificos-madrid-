import { z } from "zod";
import { api, body, json } from "@/lib/http";
import { audit } from "@/lib/auth";
import { query } from "@/lib/db";
export const PATCH = api(["administrador"], async (req, { user, params }) => {
  const d = await body(req, z.object({ revoked: z.boolean() }));
  await query("UPDATE certificates SET revoked=$2 WHERE id=$1", [Number(params.id), d.revoked]);
  await audit(user!.id, "certificate.revoke", { id: params.id, ...d });
  return json({ ok: true });
});
