import { redirect } from "next/navigation";
import { q } from "@/lib/db";
import { getUser } from "@/lib/session";
import { PageHead } from "@/components/PageHead";
import { CourseAdmin } from "@/components/admin/CourseAdmin";
import { hotmartConfig } from "@/lib/hotmart";
export default async function Page() {
  const me = (await getUser())!;
  if (me.role !== "admin") redirect("/admin");
  const rows = await q("SELECT id, title, summary, price_eur::float AS price_eur, price_note, hotmart_product_name, status FROM courses ORDER BY position");
  const cfg = hotmartConfig();
  return (<><PageHead kicker="Administración" title="Cursos y precio">El precio de 39 € es una referencia provisional. Hotmart: <b className={cfg.enabled ? "text-ok" : "text-coral"}>{cfg.enabled ? "configurado" : "modo de pruebas (sin credenciales)"}</b>.</PageHead><CourseAdmin rows={rows as any} /></>);
}
