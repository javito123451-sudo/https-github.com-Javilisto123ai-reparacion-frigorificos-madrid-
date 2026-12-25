import { NextResponse } from "next/server";
import { getUser, sameOrigin, type Role, type SessionUser } from "./session";

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export const bad = (m: string, s = 400) => new HttpError(s, m);

type Ctx<P> = { params: Promise<P> };
interface Opts { roles?: Role[]; auth?: boolean }

/** Envoltorio de rutas: autenticación, roles, origen y errores uniformes. */
export function api<P = {}>(opts: Opts, fn: (req: Request, user: SessionUser | null, params: P) => Promise<unknown>) {
  return async (req: Request, ctx: Ctx<P>) => {
    try {
      if (req.method !== "GET" && req.method !== "HEAD") {
        if (!(await sameOrigin())) throw new HttpError(403, "Origen no permitido");
      }
      const user = await getUser();
      if ((opts.auth !== false || opts.roles) && !user) throw new HttpError(401, "Inicia sesión para continuar");
      if (opts.roles && user && !opts.roles.includes(user.role)) throw new HttpError(403, "No tienes permiso para hacer esto");
      const out = await fn(req, user, (await ctx.params) as P);
      return out instanceof Response ? out : NextResponse.json(out ?? { ok: true });
    } catch (e) {
      if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status });
      console.error(e);
      return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
    }
  };
}

export async function body<T = any>(req: Request): Promise<T> {
  const ct = req.headers.get("content-type") ?? "";
  if (!ct.includes("application/json")) throw bad("Se esperaba JSON", 415);
  try { return (await req.json()) as T; } catch { throw bad("JSON no válido"); }
}

export const str = (v: unknown, name: string, max = 2000, min = 1): string => {
  if (typeof v !== "string") throw bad(`${name}: texto requerido`);
  const t = v.trim();
  if (t.length < min) throw bad(`${name}: no puede estar vacío`);
  if (t.length > max) throw bad(`${name}: máximo ${max} caracteres`);
  return t;
};
export const intId = (v: string, name = "id") => {
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1) throw bad(`${name} no válido`, 400);
  return n;
};
