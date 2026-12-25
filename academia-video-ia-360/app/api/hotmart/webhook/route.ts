import { NextResponse } from "next/server";
import { q, q1, tx } from "@/lib/db";
import { GRANT_EVENTS, REVOKE_EVENTS, hotmartConfig, hottokValid } from "@/lib/hotmart";

// Webhook de Hotmart. Sin HOTMART_HOTTOK configurado responde 503 (modo de pruebas): no acepta nada.
// Estructura asumida (webhook v2.0.0): { event, data: { buyer:{email}, product:{id}, purchase:{transaction} } }
// VERIFICAR contra la documentación vigente de Hotmart antes de producción.
export async function POST(req: Request) {
  const cfg = hotmartConfig();
  if (!cfg.enabled) return NextResponse.json({ error: "Hotmart no configurado (modo de pruebas)" }, { status: 503 });
  if (!hottokValid(req.headers.get("x-hotmart-hottok"))) return NextResponse.json({ error: "Token no válido" }, { status: 401 });
  let p: any;
  try { p = await req.json(); } catch { return NextResponse.json({ error: "JSON no válido" }, { status: 400 }); }
  const event = String(p?.event ?? "");
  const email = String(p?.data?.buyer?.email ?? "").trim().toLowerCase();
  const tr = String(p?.data?.purchase?.transaction ?? "");
  const productId = String(p?.data?.product?.id ?? "");
  if (!event || !email || !tr) return NextResponse.json({ error: "Datos incompletos" }, { status: 400 });
  if (cfg.productId && productId !== cfg.productId) return NextResponse.json({ ok: true, ignored: "otro producto" });
  const course = await q1("SELECT id FROM courses WHERE status='active' ORDER BY position LIMIT 1");
  if (!course) return NextResponse.json({ error: "Sin curso activo" }, { status: 500 });
  const done = await q("INSERT INTO hotmart_events (event, transaction_ref) VALUES ($1,$2) ON CONFLICT DO NOTHING RETURNING id", [event, tr]);
  if (!done.length) return NextResponse.json({ ok: true, duplicate: true });
  await tx(async (c) => {
    const u = (await c.query("SELECT id FROM users WHERE email=$1", [email])).rows[0];
    if (GRANT_EVENTS.includes(event)) {
      if (u) await c.query("INSERT INTO enrollments (user_id, course_id, source, external_ref) VALUES ($1,$2,'hotmart',$3) ON CONFLICT DO NOTHING", [u.id, course.id, tr]);
      else await c.query("INSERT INTO pending_enrollments (email, course_id, external_ref) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING", [email, course.id, tr]);
    } else if (REVOKE_EVENTS.includes(event)) {
      if (u) await c.query("DELETE FROM enrollments WHERE user_id=$1 AND course_id=$2 AND source='hotmart'", [u.id, course.id]);
      await c.query("DELETE FROM pending_enrollments WHERE email=$1 AND course_id=$2", [email, course.id]);
    }
  });
  return NextResponse.json({ ok: true });
}
