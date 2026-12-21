import "server-only";
import { q, one, tx } from "../db";
import { audit } from "../audit";
import { normalizeEvent, PayloadError, type NormalizedEvent } from "./adapter";

export type ProcessResult = { status: "processed" | "duplicate" | "ignored" | "rejected"; detail: string };

async function courseForProduct(productId: string | null) {
  if (productId) {
    const c = await one<{ id: number }>("SELECT id FROM courses WHERE hotmart_product_id=$1", [productId]);
    if (c) return c.id;
  }
  const envId = process.env.HOTMART_PRODUCT_ID;
  if (envId && productId === envId) return (await one<{ id: number }>("SELECT id FROM courses WHERE slug='electricidad-desde-cero'"))?.id ?? null;
  return null;
}

/**
 * Procesa un evento de Hotmart ya AUTENTICADO (la verificación del hottok la hace la ruta de la API;
 * los eventos de prueba los genera el panel de administración con isTest=true).
 * Idempotente: un mismo event_id no se procesa dos veces.
 */
export async function processHotmartEvent(payload: unknown, opts: { isTest: boolean }): Promise<ProcessResult> {
  let ev: NormalizedEvent;
  try { ev = normalizeEvent(payload); } catch (e) {
    if (e instanceof PayloadError) return { status: "rejected", detail: e.message };
    throw e;
  }
  const ins = await q("INSERT INTO hotmart_events(event_id,event_type,is_test,payload) VALUES ($1,$2,$3,$4) ON CONFLICT (event_id) DO NOTHING RETURNING id",
    [ev.eventId, ev.type, opts.isTest, JSON.stringify(payload)]);
  if (!ins.length) return { status: "duplicate", detail: "Evento ya recibido anteriormente; no se vuelve a procesar." };
  const eventRowId = ins[0].id;
  const finish = async (result: string, error?: string) => { await q("UPDATE hotmart_events SET result=$2, error=$3 WHERE id=$1", [eventRowId, result, error ?? null]); };

  if (ev.action === "ignore") { await finish("ignored"); return { status: "ignored", detail: `Evento ${ev.type} registrado sin acción de acceso.` }; }
  if (!ev.email || !ev.transactionId) { await finish("rejected", "Faltan email o transacción"); return { status: "rejected", detail: "El evento no incluye comprador o transacción." }; }
  const courseId = await courseForProduct(ev.productId);
  if (!courseId) { await finish("rejected", "Producto desconocido"); return { status: "rejected", detail: `Producto ${ev.productId} no asociado a ningún curso.` }; }

  try {
    await tx(async (c) => {
      await c.query(
        `INSERT INTO purchases(transaction_id,email,buyer_name,product_id,course_id,status,amount_cents,currency,is_test)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         ON CONFLICT (transaction_id) DO UPDATE SET status=EXCLUDED.status, updated_at=now()`,
        [ev.transactionId, ev.email, ev.name, ev.productId, courseId, ev.purchaseStatus, ev.amountCents, ev.currency, opts.isTest]);
      const u = (await c.query("SELECT id FROM users WHERE lower(email)=$1", [ev.email])).rows[0];
      if (!u) return; // el acceso se concede al registrarse con ese correo (ver applyPendingPurchases)
      if (ev.action === "grant") {
        await c.query(
          `INSERT INTO enrollments(user_id,course_id,status,source) VALUES ($1,$2,'active',$3)
           ON CONFLICT (user_id,course_id) DO UPDATE SET status='active', updated_at=now(),
             source = CASE WHEN enrollments.status='active' AND enrollments.source IN ('admin','demo') THEN enrollments.source ELSE EXCLUDED.source END`,
          [u.id, courseId, opts.isTest ? "test" : "hotmart"]);
      } else {
        // Solo se retira el acceso si no queda ninguna otra compra aprobada del mismo curso para ese correo
        const other = (await c.query("SELECT 1 FROM purchases WHERE lower(email)=$1 AND course_id=$2 AND status='approved'", [ev.email, courseId])).rowCount;
        if (!other) await c.query("UPDATE enrollments SET status='revoked', updated_at=now() WHERE user_id=$1 AND course_id=$2 AND source IN ('hotmart','test')", [u.id, courseId]);
      }
    });
  } catch (e: any) {
    await finish("error", String(e?.message ?? e));
    throw e;
  }
  await finish("processed");
  await audit(null, `hotmart.${ev.action}`, ev.transactionId, { email: ev.email, test: opts.isTest, type: ev.type });
  return { status: "processed", detail: ev.action === "grant" ? "Acceso concedido (o pendiente hasta que el comprador se registre)." : "Acceso retirado." };
}

/** Al registrarse un usuario, aplica las compras aprobadas previas con su correo. */
export async function applyPendingPurchases(userId: number, email: string) {
  const rows = await q<{ course_id: number; is_test: boolean }>(
    "SELECT DISTINCT course_id, is_test FROM purchases WHERE lower(email)=lower($1) AND status='approved' AND course_id IS NOT NULL", [email]);
  for (const r of rows)
    await q(`INSERT INTO enrollments(user_id,course_id,status,source) VALUES ($1,$2,'active',$3) ON CONFLICT (user_id,course_id) DO UPDATE SET status='active', updated_at=now()`, [userId, r.course_id, r.is_test ? "test" : "hotmart"]);
  return rows.length;
}
