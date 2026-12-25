"use client";
export async function call<T = any>(url: string, method: string, data?: unknown): Promise<{ ok: boolean; status: number; data: T & { error?: string } }> {
  try {
    const r = await fetch(url, { method, headers: data !== undefined ? { "content-type": "application/json" } : undefined, body: data !== undefined ? JSON.stringify(data) : undefined });
    const j = await r.json().catch(() => ({}));
    return { ok: r.ok, status: r.status, data: j };
  } catch {
    return { ok: false, status: 0, data: { error: "No hay conexión con el servidor. Inténtalo de nuevo." } as any };
  }
}
