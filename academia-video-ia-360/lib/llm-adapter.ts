// Adaptador preparado para usar un modelo de lenguaje en el Revisor de prompts.
// Por defecto NO hay proveedor: el revisor funciona solo con reglas (coste 0).
// Para activarlo: implementar `callProvider` y definir LLM_REVIEWER_PROVIDER.
import { q1, q } from "./db";

export const llmEnabled = () => !!process.env.LLM_REVIEWER_PROVIDER;
export const dailyLimit = () => Math.max(0, Number(process.env.LLM_REVIEWER_DAILY_LIMIT ?? 5) || 0);

export async function usedToday(userId: number): Promise<number> {
  const r = await q1<{ count: number }>("SELECT count FROM llm_usage WHERE user_id=$1 AND day=CURRENT_DATE", [userId]);
  return r?.count ?? 0;
}

/** Reserva un uso respetando el límite por alumno y día. Devuelve false si se agotó. */
export async function reserveUse(userId: number): Promise<boolean> {
  const limit = dailyLimit();
  const rows = await q<{ count: number }>(
    `INSERT INTO llm_usage (user_id, day, count) VALUES ($1, CURRENT_DATE, 1)
     ON CONFLICT (user_id, day) DO UPDATE SET count = llm_usage.count + 1 WHERE llm_usage.count < $2
     RETURNING count`, [userId, limit]);
  return rows.length > 0 && limit > 0;
}

export async function llmReview(_text: string): Promise<{ feedback: string } | null> {
  // Punto de extensión: aquí se llamaría al proveedor elegido con una clave guardada en variables de entorno.
  return null;
}
