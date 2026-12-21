import { q } from "./db";

/** Registro de eventos de seguridad y administración. No debe contener contraseñas ni datos de pago. */
export async function audit(userId: number | null, action: string, target?: string, meta: Record<string, unknown> = {}) {
  try {
    await q("INSERT INTO audit_log(user_id, action, target, meta) VALUES ($1,$2,$3,$4)", [userId, action, target ?? null, JSON.stringify(meta)]);
  } catch (e) {
    console.error("audit_log", e);
  }
}
