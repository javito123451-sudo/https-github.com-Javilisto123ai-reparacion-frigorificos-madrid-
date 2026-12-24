import crypto from "node:crypto";
import { z } from "zod";
import { api, body, fail, json } from "@/lib/http";
import { audit } from "@/lib/auth";
import { processHotmartEvent } from "@/lib/hotmart";
const schema = z.object({ event: z.enum(["PURCHASE_APPROVED", "PURCHASE_COMPLETE", "PURCHASE_REFUNDED", "PURCHASE_CHARGEBACK", "PURCHASE_CANCELED", "PURCHASE_DELAYED"]),
  email: z.string().trim().toLowerCase().email(), name: z.string().max(80).default("Comprador de prueba"), eventId: z.string().max(80).optional() });
/** Simulador de eventos (SOLO modo prueba): no mueve dinero ni contacta con Hotmart. */
export const POST = api(["administrador"], async (req, { user }) => {
  if (process.env.HOTMART_TEST_MODE !== "true") return fail("El modo prueba de Hotmart está desactivado.", 403);
  const d = await body(req, schema);
  const tx = "TEST" + crypto.randomBytes(4).toString("hex").toUpperCase();
  const r = await processHotmartEvent({ id: d.eventId ?? crypto.randomUUID(), event: d.event, creation_date: Date.now(),
    data: { product: { id: process.env.HOTMART_PRODUCT_ID || "PRODUCTO_PRUEBA", name: "PLADUR desde cero (prueba)" }, buyer: { email: d.email, name: d.name }, purchase: { transaction: tx, status: d.event } } }, { test: true });
  await audit(user!.id, "hotmart.simulate", d);
  return json(r.body, r.status);
});
