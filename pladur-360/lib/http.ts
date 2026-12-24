import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { getUser, type Role, type SessionUser } from "./auth";

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });
export const fail = (message: string, status = 400, extra: object = {}) => NextResponse.json({ error: message, ...extra }, { status });

/** Defensa CSRF adicional a SameSite=Lax: en métodos que modifican, el Origin debe coincidir con el Host. */
export function sameOrigin(req: Request): boolean {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return true;
  const origin = req.headers.get("origin");
  if (!origin) return true; // llamadas servidor-a-servidor / herramientas (las cookies SameSite=Lax no viajan en POST cross-site)
  try {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

type Handler<U> = (req: Request, ctx: { user: U; params: Record<string, string> }) => Promise<Response>;

export function api(roles: Role[] | "public" | "auth", handler: Handler<SessionUser | null>) {
  return async (req: Request, routeCtx: { params: Promise<Record<string, string>> }) => {
    try {
      if (!sameOrigin(req)) return fail("Origen no permitido", 403);
      const user = roles === "public" ? await getUser() : await getUser();
      if (roles !== "public") {
        if (!user) return fail("No autenticado", 401);
        if (Array.isArray(roles) && !roles.includes(user.role)) return fail("Permiso denegado", 403);
      }
      const params = routeCtx?.params ? await routeCtx.params : {};
      return await handler(req, { user, params });
    } catch (e) {
      if (e instanceof ZodError) return fail("Datos no válidos", 422, { issues: e.issues.map((i) => ({ path: i.path.join("."), message: i.message })) });
      console.error("[api]", e);
      return fail("Error interno del servidor", 500);
    }
  };
}

export async function body<T>(req: Request, schema: ZodType<T>): Promise<T> {
  let raw: unknown;
  try { raw = await req.json(); } catch { throw new ZodError([{ code: "custom", path: [], message: "JSON inválido" }]); }
  return schema.parse(raw);
}
