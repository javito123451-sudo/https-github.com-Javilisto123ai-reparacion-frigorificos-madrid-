import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { q, one } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { createResetToken, consumeResetToken, tokenIsValid } from "@/lib/password-reset";
import { sendEmail } from "@/lib/email";

const EMAIL = `reset-${Date.now()}@academia360.test`; let uid: number;
beforeAll(async () => { uid = (await one<any>("INSERT INTO users(name,email,password_hash,role) VALUES ('Prueba reset',$1,$2,'alumno') RETURNING id", [EMAIL, await hashPassword("Antigua12345")]))!.id; });
afterAll(async () => { await q("DELETE FROM users WHERE id=$1", [uid]); });

describe("recuperación de contraseña", () => {
  it("correo inexistente: no genera token (la respuesta pública es idéntica)", async () => { expect(await createResetToken("no-existe@academia360.test")).toBeNull(); });
  it("token válido cambia la contraseña, es de un solo uso y cierra sesiones", async () => {
    await q("INSERT INTO sessions(user_id,token_hash,expires_at) VALUES ($1,'x-sesion', now()+interval '1 day')", [uid]);
    const r = (await createResetToken(EMAIL))!; expect(r.token).toMatch(/^[0-9a-f]{64}$/);
    expect(await tokenIsValid(r.token)).toBe(true);
    expect(await one("SELECT 1 FROM password_resets WHERE token_hash=$1", [r.token])).toBeNull(); // en BD solo hay el hash
    expect((await consumeResetToken(r.token, "corta1")).ok).toBe(false);                            // política de contraseñas
    expect(await tokenIsValid(r.token)).toBe(true);                                                  // un intento fallido no lo consume
    expect((await consumeResetToken(r.token, "Nueva-clave-2026")).ok).toBe(true);
    expect(await verifyPassword("Nueva-clave-2026", (await one<any>("SELECT password_hash h FROM users WHERE id=$1", [uid]))!.h)).toBe(true);
    expect(await verifyPassword("Antigua12345", (await one<any>("SELECT password_hash h FROM users WHERE id=$1", [uid]))!.h)).toBe(false);
    expect((await one<any>("SELECT count(*)::int n FROM sessions WHERE user_id=$1", [uid]))!.n).toBe(0);
    expect((await consumeResetToken(r.token, "Otra-clave-2026")).ok).toBe(false);                   // reutilización
  });
  it("token caducado o inventado no sirve", async () => {
    const r = (await createResetToken(EMAIL))!;
    await q("UPDATE password_resets SET expires_at = now() - interval '1 minute' WHERE user_id=$1", [uid]);
    expect(await tokenIsValid(r.token)).toBe(false);
    expect((await consumeResetToken(r.token, "Nueva-clave-2027")).ok).toBe(false);
    expect((await consumeResetToken("a".repeat(64), "Nueva-clave-2027")).ok).toBe(false);
    expect((await consumeResetToken("../../etc", "Nueva-clave-2027")).ok).toBe(false);
  });
  it("máximo 3 solicitudes por hora y cuenta", async () => {
    await q("DELETE FROM password_resets WHERE user_id=$1", [uid]);
    expect(await createResetToken(EMAIL)).not.toBeNull(); expect(await createResetToken(EMAIL)).not.toBeNull(); expect(await createResetToken(EMAIL)).not.toBeNull();
    expect(await createResetToken(EMAIL)).toBeNull();
  });
  it("sin RESEND_API_KEY no se envía nada y se indica", async () => {
    const k = process.env.RESEND_API_KEY; delete process.env.RESEND_API_KEY;
    expect(await sendEmail({ to: "a@b.c", subject: "x", text: "y" })).toEqual({ sent: false, reason: "not-configured" });
    if (k) process.env.RESEND_API_KEY = k;
  });
});
