import { NextResponse } from "next/server";
import { verifyHottok } from "@/lib/hotmart/adapter";
import { processHotmartEvent } from "@/lib/hotmart/process";

/**
 * Webhook de Hotmart. Autenticación: cabecera X-HOTMART-HOTTOK comparada en tiempo constante con HOTMART_HOTTOK.
 * Sin token configurado el endpoint RECHAZA todo (nunca acepta eventos sin autenticar).
 * Los eventos duplicados (mismo id) se registran una vez y se responden 200 sin reprocesar.
 */
export async function POST(req: Request) {
  const expected = process.env.HOTMART_HOTTOK;
  if (!expected) return NextResponse.json({ error: "Integración no configurada" }, { status: 503 });
  if (!verifyHottok(req.headers.get("x-hotmart-hottok"), expected)) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "JSON inválido" }, { status: 400 }); }
  try {
    const r = await processHotmartEvent(body, { isTest: false });
    return NextResponse.json(r, { status: r.status === "rejected" ? 422 : 200 });
  } catch (e) {
    console.error("hotmart webhook", e);
    return NextResponse.json({ error: "Error interno" }, { status: 500 }); // Hotmart reintentará
  }
}
