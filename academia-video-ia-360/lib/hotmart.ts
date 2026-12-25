// Capa de integración con Hotmart. Sin credenciales = MODO DE PRUEBAS:
// ni se simulan pagos ni se inventan confirmaciones de compra.
export interface HotmartConfig { enabled: boolean; hottok?: string; productId?: string; checkoutUrl?: string }
export function hotmartConfig(): HotmartConfig {
  const hottok = process.env.HOTMART_HOTTOK?.trim();
  return { enabled: !!hottok, hottok: hottok || undefined, productId: process.env.HOTMART_PRODUCT_ID?.trim() || undefined, checkoutUrl: process.env.HOTMART_CHECKOUT_URL?.trim() || undefined };
}
export const isTestMode = () => !hotmartConfig().enabled;

/** Comparación en tiempo constante del token (cabecera X-HOTMART-HOTTOK). */
import { timingSafeEqual } from "node:crypto";
export function hottokValid(received: string | null): boolean {
  const cfg = hotmartConfig();
  if (!cfg.enabled || !received) return false;
  const a = Buffer.from(received), b = Buffer.from(cfg.hottok!);
  return a.length === b.length && timingSafeEqual(a, b);
}

export const GRANT_EVENTS = ["PURCHASE_APPROVED", "PURCHASE_COMPLETE"];
export const REVOKE_EVENTS = ["PURCHASE_REFUNDED", "PURCHASE_CHARGEBACK", "PURCHASE_CANCELED"];
