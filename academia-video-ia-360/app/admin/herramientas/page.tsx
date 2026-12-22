import { q } from "@/lib/db";
import { PageHead } from "@/components/PageHead";
import { ToolsAdmin } from "@/components/admin/ToolsAdmin";
export default async function Page() {
  const rows = await q("SELECT id, name, model, clip_seconds, credits, source_url, to_char(reviewed_on,'YYYY-MM-DD') AS reviewed_on, notes FROM tools ORDER BY name");
  return (<><PageHead kicker="Administración" title="Herramientas">Ficha editable: nombre, modelo, duración de clip, créditos, fuente y fecha de revisión. Se actualiza aquí, sin tocar las lecciones. Solo se rellena con datos de la ayuda oficial.</PageHead><ToolsAdmin rows={rows as any} /></>);
}
