// Prueba del endpoint /api/hotmart con eventos GENERADOS LOCALMENTE (no son de Hotmart real).
// Requiere arrancar la app con HOTMART_HOTTOK=tok-prueba y HOTMART_PRODUCT_ID=PROD-PRUEBA.
const BASE = process.env.BASE_URL || "http://localhost:3100"; let bad = 0;
const check = (n, ok, x = "") => { console.log(`${ok ? "PASS" : "FAIL"}  ${n}${x ? " — " + x : ""}`); if (!ok) bad++; };
const id = Date.now(); const email = `alumno@academia360.test`;
const ev = (event, eid) => ({ id: eid, event, version: "2.0.0", data: { product: { id: "PROD-PRUEBA" }, buyer: { email, name: "Alumno Demo" }, purchase: { transaction: "HP-WH-" + id, price: { value: 39, currency_value: "EUR" } } } });
const post = (body, tok) => fetch(BASE + "/api/hotmart", { method: "POST", headers: { "content-type": "application/json", ...(tok ? { "x-hotmart-hottok": tok } : {}) }, body: JSON.stringify(body) });
let r = await post(ev("PURCHASE_APPROVED", "wh-1-" + id)); check("Sin hottok → 401", r.status === 401, r.status);
r = await post(ev("PURCHASE_APPROVED", "wh-1-" + id), "incorrecto"); check("hottok incorrecto → 401", r.status === 401, r.status);
r = await post({ basura: true }, "tok-prueba"); check("Payload inválido → 4xx", r.status >= 400 && r.status < 500, r.status);
r = await post(ev("PURCHASE_APPROVED", "wh-1-" + id), "tok-prueba"); let j = await r.json(); check("Compra aprobada válida procesada", r.ok && j.status === "processed", JSON.stringify(j));
r = await post(ev("PURCHASE_APPROVED", "wh-1-" + id), "tok-prueba"); j = await r.json(); check("Evento repetido detectado como duplicado", j.status === "duplicate", JSON.stringify(j));
r = await post(ev("PURCHASE_REFUNDED", "wh-2-" + id), "tok-prueba"); j = await r.json(); check("Reembolso procesado", j.status === "processed", JSON.stringify(j));
process.exit(bad ? 1 : 0);
