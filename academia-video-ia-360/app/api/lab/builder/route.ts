import { api, body, bad } from "@/lib/api";
import { q } from "@/lib/db";
import { BUILDER_OPTIONS, buildPrompt, isBuilderComplete, type BuilderChoice, type BuilderKey } from "@/lib/elements";
import { reviewPrompt } from "@/lib/reviewer";

/** Registra el reto del laboratorio: el servidor comprueba que el prompt construido tiene los siete elementos. */
export const POST = api({}, async (req, user) => {
  const b = await body(req);
  const choices: BuilderChoice = {};
  for (const k of Object.keys(BUILDER_OPTIONS) as BuilderKey[]) {
    const v = b.choices?.[k];
    if (typeof v === "string" && BUILDER_OPTIONS[k].some((o) => o.v === v)) choices[k] = v;
  }
  if (!isBuilderComplete(choices)) throw bad("Elige una opción en los ocho campos para completar el reto.");
  const prompt = buildPrompt(choices);
  const review = reviewPrompt(prompt);
  if (review.score < 7) throw bad("El prompt resultante no tiene los siete elementos.");
  await q("INSERT INTO lab_results (user_id, kind, data) VALUES ($1,'builder_complete',$2)", [user!.id, JSON.stringify({ choices, prompt })]);
  return { ok: true, prompt, score: review.score };
});
