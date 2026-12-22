import "server-only";

export interface Mail { to: string; subject: string; text: string; html?: string }
export type MailResult = { sent: true } | { sent: false; reason: "not-configured" | "provider-error" };

/**
 * Envío de correo transaccional con Resend (https://resend.com).
 * Requiere RESEND_API_KEY y EMAIL_FROM (remitente de un dominio verificado en Resend).
 * Sin configuración NO se envía nada (y nunca se registra el contenido del correo, que puede incluir enlaces con token).
 */
export async function sendEmail(m: Mail): Promise<MailResult> {
  const key = process.env.RESEND_API_KEY, from = process.env.EMAIL_FROM;
  if (!key || !from) return { sent: false, reason: "not-configured" };
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [m.to], subject: m.subject, text: m.text, html: m.html }),
      signal: AbortSignal.timeout(10000),
    });
    if (!r.ok) { console.error("[email] el proveedor respondió", r.status); return { sent: false, reason: "provider-error" }; }
    return { sent: true };
  } catch (e) { console.error("[email] fallo de red", (e as Error).name); return { sent: false, reason: "provider-error" }; }
}
