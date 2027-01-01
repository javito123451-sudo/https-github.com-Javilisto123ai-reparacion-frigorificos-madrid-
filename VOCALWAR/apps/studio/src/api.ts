/** Cliente de la API VOCALWAR. El token JWT se guarda en localStorage. */
const BASE: string = (import.meta.env.VITE_API_URL as string | undefined) ?? '';
const TOKEN_KEY = 'vocalwar.token';

export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t: string | null) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

async function req(method: string, path: string, body?: unknown): Promise<Response> {
  const headers: Record<string, string> = {};
  const t = getToken(); if (t) headers.authorization = `Bearer ${t}`;
  let payload: BodyInit | undefined;
  if (body instanceof FormData) payload = body;
  else if (body !== undefined) { headers['content-type'] = 'application/json'; payload = JSON.stringify(body); }
  let res: Response;
  try { res = await fetch(BASE + path, { method, headers, body: payload }); }
  catch { throw new ApiError(0, 'Sin conexión con el servidor'); }
  if (!res.ok) {
    let msg = `Error ${res.status}`;
    try { msg = (await res.json()).error ?? msg; } catch { /* sin cuerpo */ }
    if (res.status === 401 && t) { setToken(null); window.dispatchEvent(new Event('vocalwar:logout')); }
    throw new ApiError(res.status, msg);
  }
  return res;
}
const json = async <T = any>(m: string, p: string, b?: unknown): Promise<T> => {
  const r = await req(m, p, b); return r.status === 204 ? (undefined as T) : r.json();
};

export const api = {
  get: <T = any>(p: string) => json<T>('GET', p),
  post: <T = any>(p: string, b?: unknown) => json<T>('POST', p, b),
  del: <T = any>(p: string) => json<T>('DELETE', p),
  blob: async (p: string) => (await req('GET', p)).blob(),
  upload: <T = any>(title: string, wav: Uint8Array, durationMs: number, settings: unknown) => {
    const f = new FormData();
    f.append('title', title); f.append('duration_ms', String(Math.round(durationMs))); f.append('settings', JSON.stringify(settings));
    f.append('file', new Blob([wav as BlobPart], { type: 'audio/wav' }), 'take.wav');
    return json<T>('POST', '/api/takes', f);
  },
  wsUrl: (room: string) => {
    const origin = BASE || location.origin;
    return `${origin.replace(/^http/, 'ws')}/ws/room/${encodeURIComponent(room)}?token=${encodeURIComponent(getToken() ?? '')}`;
  },
};

export interface User { id: number; username: string; display_name: string; plan: string; email?: string }
