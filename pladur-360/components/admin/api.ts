"use client";
export async function call(method: string, url: string, body?: unknown): Promise<{ ok: boolean; data: any }> {
  const r = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  const data = await r.json().catch(() => ({}));
  if (!r.ok && data.issues) data.error = `${data.error}: ${data.issues.map((i: any) => `${i.path} ${i.message}`).join("; ")}`;
  return { ok: r.ok, data };
}
