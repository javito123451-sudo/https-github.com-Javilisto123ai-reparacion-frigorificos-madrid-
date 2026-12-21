/**
 * Adaptador de Hotmart (webhooks). Parte PURA: verificación y normalización.
 *
 * ⚠ Estructura del evento basada en la documentación pública de webhooks de Hotmart (versión 2.0.0):
 *   { id, creation_date, event, version, data: { product:{id,name}, buyer:{email,name},
 *     purchase:{ transaction, status, price:{ value, currency_value } } } }
 *   y cabecera de autenticación `X-HOTMART-HOTTOK` (token configurado en el panel de Hotmart).
 * Antes de ir a producción, contrastar estos campos con la documentación vigente y con eventos de
 * la sandbox de Hotmart (ver documentation/guia-hotmart.md). No se ha podido probar contra Hotmart real.
 */
import crypto from "node:crypto";

export type HotmartAction = "grant" | "revoke" | "ignore";

export interface NormalizedEvent {
  eventId: string;
  type: string;
  transactionId: string | null;
  email: string | null;
  name: string | null;
  productId: string | null;
  amountCents: number | null;
  currency: string | null;
  action: HotmartAction;
  /** Estado de la compra que se guarda en `purchases.status` */
  purchaseStatus: string;
}

const GRANT = new Set(["PURCHASE_APPROVED", "PURCHASE_COMPLETE"]);
const REVOKE = new Set(["PURCHASE_CANCELED", "PURCHASE_REFUNDED", "PURCHASE_CHARGEBACK", "SUBSCRIPTION_CANCELLATION"]);
const STATUS: Record<string, string> = {
  PURCHASE_APPROVED: "approved", PURCHASE_COMPLETE: "approved", PURCHASE_CANCELED: "canceled",
  PURCHASE_REFUNDED: "refunded", PURCHASE_CHARGEBACK: "chargeback", SUBSCRIPTION_CANCELLATION: "canceled",
  PURCHASE_DELAYED: "delayed", PURCHASE_BILLET_PRINTED: "delayed",
};

export function actionFor(type: string): HotmartAction {
  if (GRANT.has(type)) return "grant";
  if (REVOKE.has(type)) return "revoke";
  return "ignore";
}

/** Comparación en tiempo constante del token de Hotmart. Si no hay token configurado SIEMPRE rechaza. */
export function verifyHottok(received: string | null | undefined, expected: string | null | undefined): boolean {
  if (!expected || !received) return false;
  const a = crypto.createHash("sha256").update(received).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

export class PayloadError extends Error {}

export function normalizeEvent(payload: any): NormalizedEvent {
  if (!payload || typeof payload !== "object") throw new PayloadError("Cuerpo del evento inválido");
  const type = typeof payload.event === "string" ? payload.event : null;
  if (!type) throw new PayloadError("Falta el tipo de evento (event)");
  const data = payload.data ?? {};
  const purchase = data.purchase ?? {};
  const transactionId: string | null = purchase.transaction ?? null;
  const price = purchase.price ?? purchase.full_price ?? {};
  const value = typeof price.value === "number" ? price.value : null;
  const email: string | null = typeof data.buyer?.email === "string" ? data.buyer.email.trim().toLowerCase() : null;
  const eventId: string =
    typeof payload.id === "string" && payload.id
      ? payload.id
      : crypto.createHash("sha256").update(`${type}|${transactionId ?? ""}|${payload.creation_date ?? ""}`).digest("hex");
  return {
    eventId, type, transactionId, email,
    name: data.buyer?.name ?? null,
    productId: data.product?.id != null ? String(data.product.id) : null,
    amountCents: value !== null ? Math.round(value * 100) : null,
    currency: price.currency_value ?? null,
    action: actionFor(type),
    purchaseStatus: STATUS[type] ?? "other",
  };
}
