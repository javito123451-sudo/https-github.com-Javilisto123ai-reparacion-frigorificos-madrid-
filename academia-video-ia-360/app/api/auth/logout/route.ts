import { api } from "@/lib/api";
import { destroySession } from "@/lib/session";
export const POST = api({ auth: false }, async () => { await destroySession(); return { ok: true }; });
