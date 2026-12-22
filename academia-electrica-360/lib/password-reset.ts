import "server-only";
import crypto from "node:crypto";
import { q, one, tx } from "./db";
import { hashPassword, passwordProblem } from "./auth";
import { audit } from "./audit";
import { sendEmail } from "./email";

const sha = (t: string) => crypto.createHash("sha256").update(t).digest("hex");
export const RESET_MINUTES = 60;
const MAX_REQUESTS_PER_HOUR = 3;

/** Crea un token para el correo si existe una cuenta activa y no se ha superado el límite. Devuelve null en otro caso. */
export async function createResetToken(email: string): Promise<{ token: string; userId: number; name: string } | null> {
  const u = await one<{ id: number; name: string }>("SELECT id,name FROM users WHERE email=$1 AND active", [email]);
  if (!u) return null;
  const recent = (await one<{ n: number }>("SELECT count(*)::int AS n FROM password_resets WHERE user_id=$1 AND created_at > now() - interval '1 hour'", [u.id]))!.n;
  if (recent >= MAX_REQUESTS_PER_HOUR) return null;
  const token = crypto.randomBytes(32).toString("hex");
  await q("INSERT INTO password_resets(user_id,token_hash,expires_at) VALUES ($1,$2, now() + ($3 || ' minutes')::interval)", [u.id, sha(token), String(RESET_MINUTES)]);
  return { token, userId: u.id, name: u.name };
}

export async function requestPasswordReset(email: string) {
  const r = await createResetToken(email);
  if (!r) return;
  const url = `${process.env.APP_URL ?? ""}/restablecer/${r.token}`;
  const text = `Hola ${r.name},\n\nHas pedido restablecer la contraseña de tu cuenta en Academia Eléctrica 360. Abre este enlace (válido ${RESET_MINUTES} minutos y de un solo uso):\n\n${url}\n\nSi no has sido tú, ignora este mensaje: tu contraseña no cambiará.\n\nAcademia Eléctrica 360`;
  const html = `<p>Hola ${r.name.replace(/[<>&]/g, "")},</p><p>Has pedido restablecer la contraseña de tu cuenta en <b>Academia Eléctrica 360</b>. Pulsa el botón (válido ${RESET_MINUTES} minutos y de un solo uso):</p><p><a href="${url}" style="background:#102B4E;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Crear nueva contraseña</a></p><p>Si el botón no funciona, copia este enlace: ${url}</p><p>Si no has sido tú, ignora este mensaje: tu contraseña no cambiará.</p>`;
  const res = await sendEmail({ to: email, subject: "Restablece tu contraseña · Academia Eléctrica 360", text, html });
  await audit(r.userId, res.sent ? "auth.reset_requested" : "auth.reset_not_sent", undefined, { reason: res.sent ? undefined : res.reason });
}

export async function tokenIsValid(token: string): Promise<boolean> {
  if (!/^[0-9a-f]{64}$/.test(token)) return false;
  return !!(await one("SELECT 1 FROM password_resets WHERE token_hash=$1 AND used_at IS NULL AND expires_at>now()", [sha(token)]));
}

/** Consume el token (un solo uso), cambia la contraseña y cierra todas las sesiones. */
export async function consumeResetToken(token: string, password: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const prob = passwordProblem(password);
  if (prob) return { ok: false, error: prob };
  if (!/^[0-9a-f]{64}$/.test(token)) return { ok: false, error: "Enlace no válido o caducado. Solicita uno nuevo." };
  const hash = await hashPassword(password);
  const uid = await tx(async (c) => {
    const r = await c.query("UPDATE password_resets SET used_at=now() WHERE token_hash=$1 AND used_at IS NULL AND expires_at>now() RETURNING user_id", [sha(token)]);
    if (!r.rowCount) return null;
    const id = r.rows[0].user_id as number;
    await c.query("UPDATE users SET password_hash=$2 WHERE id=$1", [id, hash]);
    await c.query("DELETE FROM sessions WHERE user_id=$1", [id]);
    await c.query("UPDATE password_resets SET used_at=now() WHERE user_id=$1 AND used_at IS NULL", [id]);
    await c.query("DELETE FROM login_attempts WHERE email=(SELECT email FROM users WHERE id=$1)", [id]);
    return id;
  });
  if (!uid) return { ok: false, error: "Enlace no válido o caducado. Solicita uno nuevo." };
  await audit(uid, "auth.reset_done");
  return { ok: true };
}
