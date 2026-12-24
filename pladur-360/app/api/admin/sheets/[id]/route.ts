import { z } from "zod";
import { api, body, fail, json } from "@/lib/http";
import { audit, STAFF } from "@/lib/auth";
import { query } from "@/lib/db";
const n = z.number().positive().max(1e6).nullable();
const params = z.object({
  descripcion: z.string().max(500),
  placa: z.object({ anchoMm: n, altoMm: n, espesorMm: n, tipo: z.string().max(200) }),
  perfileria: z.object({ separacionMontantesMm: n, longitudMontanteMm: n, longitudCanalMm: n, montantesExtraPorHueco: z.number().min(0).max(20).nullable() }),
  fijacion: z.object({ separacionTornillosCapa1Mm: n, separacionTornillosCapa2Mm: n }),
  aislamiento: z.object({ incluido: z.boolean(), anchoPanelMm: n, largoPanelMm: n, espesorMm: n }),
  juntas: z.object({ consumoPastaKgPorM: n, consumoCintaMPorMJunta: n }),
  capasMax: z.number().int().min(1).max(4), notas: z.array(z.string().max(500)).max(20),
});
const schema = z.object({ name: z.string().min(3).max(160), verified: z.boolean(), source_doc: z.string().max(500).nullable(), params });
export const PATCH = api(STAFF, async (req, { user, params: p }) => {
  const d = await body(req, schema);
  if (d.verified && (!d.source_doc || d.source_doc.trim().length < 5)) return fail("Para marcar una ficha como verificada debes indicar la documentación técnica de origen.", 422);
  if (d.verified && user!.role !== "administrador") return fail("Solo un administrador puede verificar una ficha.", 403);
  await query("UPDATE system_sheets SET name=$2,verified=$3,source_doc=$4,params=$5,updated_by=$6,updated_at=now() WHERE id=$1", [Number(p.id), d.name, d.verified, d.source_doc, JSON.stringify(d.params), user!.id]);
  await audit(user!.id, "sheet.update", { id: p.id, verified: d.verified });
  return json({ ok: true });
});
