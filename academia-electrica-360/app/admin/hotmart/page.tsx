import { requirePermission } from "@/lib/auth";
import { q } from "@/lib/db";
import { PageHeader, Notice, fmtDate } from "@/components/ui";
import { HotmartTestForm } from "@/components/admin/Forms";

export const metadata = { title: "Hotmart" };
export default async function HotmartAdmin() {
  await requirePermission("hotmart.manage");
  const mode = process.env.HOTMART_MODE ?? "test";
  const cfg = [["HOTMART_MODE", mode], ["HOTMART_HOTTOK (verificación de webhooks)", !!process.env.HOTMART_HOTTOK], ["HOTMART_PRODUCT_ID", !!process.env.HOTMART_PRODUCT_ID], ["HOTMART_CHECKOUT_URL", !!process.env.HOTMART_CHECKOUT_URL], ["HOTMART_CLIENT_ID / SECRET (API, no usada en el MVP)", !!(process.env.HOTMART_CLIENT_ID && process.env.HOTMART_CLIENT_SECRET)]];
  const events = await q<any>("SELECT id,event_id,event_type,is_test,result,error,received_at FROM hotmart_events ORDER BY id DESC LIMIT 30");
  const purchases = await q<any>("SELECT transaction_id,email,status,amount_cents,currency,is_test,updated_at FROM purchases ORDER BY updated_at DESC LIMIT 30");
  const courses = await q<any>("SELECT id,title FROM courses ORDER BY id");
  return (
    <div className="space-y-6">
      <PageHeader title="Integración con Hotmart" subtitle="Webhook de compras, protección frente a duplicados y modo de pruebas." />
      <Notice tone="warn" title="Estado de la integración">El endpoint <code>/api/hotmart</code> está implementado y probado con eventos generados internamente. <strong>No se ha probado contra Hotmart real</strong> (faltan credenciales). Sin <code>HOTMART_HOTTOK</code> configurado, el endpoint rechaza todos los eventos.</Notice>
      <div className="card"><h2 className="mb-2 font-bold text-navy">Configuración (sin mostrar secretos)</h2><ul className="space-y-1 text-sm">{cfg.map(([k, v]) => <li key={k as string}><code>{k as string}</code>: {typeof v === "boolean" ? (v ? <span className="font-semibold text-ok">configurado</span> : <span className="font-semibold text-bad">sin configurar</span>) : <strong>{String(v)}</strong>}</li>)}</ul></div>
      {mode === "test" ? <HotmartTestForm courses={courses} /> : <Notice>Modo live: los eventos de prueba están desactivados.</Notice>}
      <section><h2 className="mb-2 text-lg font-bold text-navy">Eventos recibidos</h2><div className="card overflow-x-auto !p-0"><table className="w-full text-xs"><thead className="bg-navy-50 text-left text-navy"><tr><th className="p-2">Fecha</th><th className="p-2">Tipo</th><th className="p-2">ID de evento</th><th className="p-2">Resultado</th></tr></thead><tbody>{events.map((e: any) => <tr key={e.id} className="border-t border-navy/10"><td className="p-2">{fmtDate(e.received_at, true)}</td><td className="p-2">{e.event_type} {e.is_test && <span className="chip !bg-gold-100 !text-gold-700">PRUEBA</span>}</td><td className="p-2 font-mono">{e.event_id.slice(0, 18)}</td><td className="p-2">{e.result}{e.error && ` · ${e.error}`}</td></tr>)}{events.length === 0 && <tr><td className="p-3 text-slate" colSpan={4}>Sin eventos.</td></tr>}</tbody></table></div></section>
      <section><h2 className="mb-2 text-lg font-bold text-navy">Compras registradas</h2><div className="card overflow-x-auto !p-0"><table className="w-full text-xs"><thead className="bg-navy-50 text-left text-navy"><tr><th className="p-2">Transacción</th><th className="p-2">Comprador</th><th className="p-2">Estado</th><th className="p-2">Importe</th></tr></thead><tbody>{purchases.map((p: any) => <tr key={p.transaction_id} className="border-t border-navy/10"><td className="p-2 font-mono">{p.transaction_id}{p.is_test && <span className="chip ml-1 !bg-gold-100 !text-gold-700">PRUEBA</span>}</td><td className="p-2">{p.email}</td><td className="p-2">{p.status}</td><td className="p-2">{p.amount_cents === null ? "—" : `${(p.amount_cents / 100).toFixed(2)} ${p.currency ?? ""}`}</td></tr>)}{purchases.length === 0 && <tr><td className="p-3 text-slate" colSpan={4}>Sin compras.</td></tr>}</tbody></table></div></section>
    </div>
  );
}
