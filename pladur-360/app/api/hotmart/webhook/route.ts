import { NextResponse } from "next/server";
import { hottokValid, processHotmartEvent } from "@/lib/hotmart";

export async function POST(req: Request) {
  if (!process.env.HOTMART_HOTTOK) return NextResponse.json({ error: "Webhook de Hotmart deshabilitado (HOTMART_HOTTOK no configurado)" }, { status: 503 });
  if (!hottokValid(req.headers.get("x-hotmart-hottok"))) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  let payload: any;
  try { payload = await req.json(); } catch { return NextResponse.json({ error: "JSON inválido" }, { status: 400 }); }
  const test = process.env.HOTMART_TEST_MODE === "true" && req.headers.get("x-p360-test") === "1";
  try {
    const r = await processHotmartEvent(payload, { test });
    return NextResponse.json(r.body, { status: r.status });
  } catch (e) { console.error("[hotmart]", e); return NextResponse.json({ error: "Error interno" }, { status: 500 }); }
}
