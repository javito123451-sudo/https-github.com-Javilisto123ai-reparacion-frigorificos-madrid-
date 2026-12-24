/**
 * Adaptador Hotmart (webhook de compras).
 * ESTADO: implementado a partir del formato público conocido del webhook de Hotmart (cabecera de verificación "hottok",
 * evento en `event`, comprador en `data.buyer`, producto en `data.product`). NO se ha probado contra Hotmart real:
 * requiere credenciales y la documentación oficial vigente. Mientras tanto funciona en MODO PRUEBA con eventos simulados.
 */
import crypto from "node:crypto";
import { one, query } from "./db";

export const GRANT_EVENTS = ["PURCHASE_APPROVED", "PURCHASE_COMPLETE"];
export const REVOKE_EVENTS: Record<string, "reembolsada" | "revocada"> = {
  PURCHASE_REFUNDED: "reembolsada", PURCHASE_CHARGEBACK: "reembolsada", PURCHASE_CANCELED: "revocada", SUBSCRIPTION_CANCELLATION: "revocada",
};

export function hottokValid(received: string | null): boolean {
  const expected = process.env.HOTMART_HOTTOK;
  if (!expected || !received) return false;
  const a = Buffer.from(received), b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export interface HotmartPayload {
  id?: string; event?: string; creation_date?: number;
  data?: { product?: { id?: number | string; name?: string }; buyer?: { email?: string; name?: string }; purchase?: { transaction?: string; status?: string } };
}

export async function processHotmartEvent(payload: HotmartPayload, opts: { test: boolean }) {
  const event = payload.event ?? "";
  const email = payload.data?.buyer?.email?.trim().toLowerCase() ?? null;
  const tx = payload.data?.purchase?.transaction;
  const eventId = payload.id ?? (tx ? `${event}:${tx}` : null);
  if (!event || !eventId) return { status: 422, body: { error: "Evento sin id/event" } };

  const ins = await one<{ id: number }>(
    `INSERT INTO hotmart_events(event_id,event_type,buyer_email,outcome,test,payload) VALUES($1,$2,$3,'recibido',$4,$5) ON CONFLICT (event_id) DO NOTHING RETURNING id`,
    [eventId, event, email, opts.test, JSON.stringify(payload)]);
  if (!ins) return { status: 200, body: { ok: true, duplicate: true } }; // idempotencia

  const setOutcome = (o: string) => query("UPDATE hotmart_events SET outcome=$1 WHERE id=$2", [o, ins.id]);
  const wantedProduct = process.env.HOTMART_PRODUCT_ID;
  if (wantedProduct && String(payload.data?.product?.id ?? "") !== wantedProduct) { await setOutcome("ignorado_producto"); return { status: 200, body: { ok: true, ignored: "product" } }; }
  if (!email) { await setOutcome("sin_email"); return { status: 200, body: { ok: true, ignored: "no-email" } }; }

  const course = await one<{ id: number }>("SELECT id FROM courses WHERE slug='pladur-desde-cero'");
  if (!course) { await setOutcome("sin_curso"); return { status: 500, body: { error: "Curso no configurado" } }; }
  const source = opts.test ? "hotmart_prueba" : "hotmart";

  if (GRANT_EVENTS.includes(event)) {
    const user = await one<{ id: number }>("SELECT id FROM users WHERE lower(email)=$1", [email]);
    await query(
      `INSERT INTO enrollments(user_id,email,course_id,status,source,external_ref) VALUES($1,$2,$3,'activa',$4,$5)
       ON CONFLICT (email,course_id) DO UPDATE SET status='activa', source=$4, external_ref=$5, user_id=COALESCE(enrollments.user_id,$1), updated_at=now()`,
      [user?.id ?? null, email, course.id, source, tx ?? eventId]);
    await setOutcome("acceso_activado");
    return { status: 200, body: { ok: true, action: "enrolled" } };
  }
  if (event in REVOKE_EVENTS) {
    await query("UPDATE enrollments SET status=$3, updated_at=now() WHERE lower(email)=$1 AND course_id=$2", [email, course.id, REVOKE_EVENTS[event]]);
    await setOutcome("acceso_revocado");
    return { status: 200, body: { ok: true, action: "revoked" } };
  }
  await setOutcome("registrado_sin_accion");
  return { status: 200, body: { ok: true, action: "logged" } };
}
