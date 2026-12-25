import { api, body, str } from "@/lib/api";
import { reviewPrompt } from "@/lib/reviewer";
import { dailyLimit, llmEnabled, llmReview, reserveUse, usedToday } from "@/lib/llm-adapter";

export const POST = api({}, async (req, user) => {
  const b = await body(req);
  const text = typeof b.text === "string" ? b.text.slice(0, 4000) : str(b.text, "Prompt", 4000);
  const rules = reviewPrompt(text);
  let llm: { feedback: string } | null = null;
  let llmNote: string | undefined;
  if (b.useModel) {
    if (!llmEnabled()) llmNote = "El revisor con modelo de lenguaje no está activado en esta instalación. Se usan solo las reglas (gratis).";
    else if (!(await reserveUse(user!.id))) llmNote = `Has agotado tus ${dailyLimit()} revisiones con modelo de hoy. Se usan solo las reglas.`;
    else llm = await llmReview(text);
  }
  return { ...rules, llm, llmNote, llmAvailable: llmEnabled(), llmUsedToday: await usedToday(user!.id), llmDailyLimit: dailyLimit() };
});
