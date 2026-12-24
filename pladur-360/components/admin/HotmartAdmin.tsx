"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { call } from "./api";
export default function HotmartAdmin({ events, cfg }: { events: any[]; cfg: { webhook: boolean; product: boolean; test: boolean; mode: string } }) {
  const r = useRouter(); const [msg, setMsg] = useState<string | null>(null);
  return (
    <div className="space-y-4">
      <section className="card text-sm"><h2 className="text-xl font-extrabold">Estado de la integración</h2>
        <ul className="mt-2 space-y-1"><li>{cfg.webhook ? "✅" : "⬜"} Webhook configurado (HOTMART_HOTTOK){!cfg.webhook && " — sin token, el endpoint /api/hotmart/webhook responde 503"}</li><li>{cfg.product ? "✅" : "⬜"} Id de producto (HOTMART_PRODUCT_ID)</li><li>{cfg.test ? "🧪" : "⬜"} Modo prueba {cfg.test ? "activado" : "desactivado"}</li><li>Modo de matrícula: <b>{cfg.mode}</b> ({cfg.mode === "open" ? "cualquier registro obtiene acceso — SOLO para demo" : "solo con compra aprobada"})</li></ul>
        <p className="mt-2 rounded bg-amber-50 p-2 text-amber-900">Integración <b>no probada contra Hotmart real</b>: faltan credenciales y la documentación oficial vigente. No se procesa ningún pago desde esta aplicación.</p></section>
      <section className="card"><h2 className="text-xl font-extrabold">Simulador de eventos (modo prueba)</h2>
        <form className="mt-2 grid gap-2 md:grid-cols-[1fr_220px_auto]" onSubmit={async (e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget).entries()) as any; const res = await call("POST", "/api/admin/hotmart/simulate", { email: f.email, event: f.event, eventId: f.eventId || undefined }); setMsg(res.ok ? JSON.stringify(res.data) : res.data.error); r.refresh(); }}>
          <input name="email" type="email" required className="input" placeholder="Correo del comprador" data-testid="hm-email" />
          <select name="event" className="input" data-testid="hm-event">{["PURCHASE_APPROVED", "PURCHASE_COMPLETE", "PURCHASE_REFUNDED", "PURCHASE_CHARGEBACK", "PURCHASE_CANCELED", "PURCHASE_DELAYED"].map((x) => (<option key={x}>{x}</option>))}</select>
          <button className="btn btn-dark" data-testid="hm-send">Enviar evento</button>
          <input name="eventId" className="input md:col-span-3" placeholder="Id de evento (opcional; repite el mismo para probar la prevención de duplicados)" data-testid="hm-eventid" /></form>
        {msg && <p role="status" data-testid="hm-result" className="mt-2 font-mono text-xs">{msg}</p>}</section>
      <section className="card overflow-x-auto"><h2 className="text-xl font-extrabold">Registro de eventos</h2>
        <table className="mt-2 w-full text-sm"><thead><tr className="border-b text-left"><th className="py-1">Recibido</th><th>Evento</th><th>Comprador</th><th>Resultado</th><th>Prueba</th></tr></thead><tbody>{events.map((e) => (<tr key={e.id} className="border-b border-slate-100"><td className="py-1">{new Date(e.received_at).toLocaleString("es-ES")}</td><td>{e.event_type}</td><td>{e.buyer_email}</td><td>{e.outcome}</td><td>{e.test ? "sí" : "no"}</td></tr>))}</tbody></table></section>
    </div>);
}
