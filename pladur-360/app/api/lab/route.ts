import { z } from "zod";
import { api, body, json } from "@/lib/http";
import { query } from "@/lib/db";
import { POINTS, award, giveBadge } from "@/lib/gamification";

const schema = z.object({ tool: z.enum(["montaje", "montaje_completo", "calculadora", "trasdosados", "techos"]), detail: z.record(z.string(), z.any()).optional() });

export const POST = api("auth", async (req, { user }) => {
  const d = await body(req, schema);
  await query("INSERT INTO lab_events(user_id,tool,detail) VALUES($1,$2,$3)", [user!.id, d.tool, JSON.stringify(d.detail ?? {})]);
  let pts = 0;
  if (d.tool === "montaje_completo" && (await award(user!.id, "lab:montaje", "Tabique montado en el laboratorio", POINTS.simulador))) { pts = POINTS.simulador; await giveBadge(user!.id, "manos_a_la_obra"); }
  if (d.tool === "calculadora" && (await award(user!.id, "lab:calc", "Cálculo de materiales realizado", POINTS.calculadora))) { pts = POINTS.calculadora; await giveBadge(user!.id, "calculista"); }
  return json({ ok: true, points: pts });
});
