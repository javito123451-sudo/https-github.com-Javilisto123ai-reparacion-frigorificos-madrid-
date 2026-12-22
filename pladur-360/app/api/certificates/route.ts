import crypto from "node:crypto";
import { z } from "zod";
import { api, body, fail, json } from "@/lib/http";
import { one } from "@/lib/db";

const schema = z.object({ moduleId: z.number().int().positive() });

/** Emite el certificado privado de finalización del módulo: todas las lecciones completadas + examen final aprobado. */
export const POST = api("auth", async (req, { user }) => {
  const { moduleId } = await body(req, schema);
  const m = await one<{ id: number; status: string }>("SELECT id,status FROM modules WHERE id=$1", [moduleId]);
  if (!m || m.status !== "disponible") return fail("Módulo no disponible", 404);
  const pend = await one<{ c: string }>(
    `SELECT count(*) c FROM lessons l LEFT JOIN lesson_progress p ON p.lesson_id=l.id AND p.user_id=$2 WHERE l.module_id=$1 AND l.published AND COALESCE(p.completed,false)=false`, [moduleId, user!.id]);
  if (Number(pend?.c) > 0) return fail(`Te faltan ${pend?.c} lección(es) por completar.`, 409);
  const exam = await one<{ best: string | null }>(
    "SELECT max(score_pct) best FROM quiz_attempts WHERE user_id=$1 AND module_id=$2 AND scope='module_final' AND passed", [user!.id, moduleId]);
  if (!exam?.best) return fail("Debes aprobar el examen final del módulo.", 409);
  const existing = await one<{ code: string }>("SELECT code FROM certificates WHERE user_id=$1 AND module_id=$2", [user!.id, moduleId]);
  if (existing) return json({ ok: true, code: existing.code });
  const code = "P360-" + crypto.randomBytes(5).toString("hex").toUpperCase();
  await one("INSERT INTO certificates(user_id,module_id,code,score_pct) VALUES($1,$2,$3,$4) RETURNING id", [user!.id, moduleId, code, exam.best]);
  return json({ ok: true, code }, 201);
});
