import { q } from "@/lib/db";
import { PageHead } from "@/components/PageHead";
import { ChallengeAdmin } from "@/components/admin/ChallengeAdmin";
export default async function Page() {
  const rows = await q("SELECT id, type, prompt, data, explanation, active FROM challenges ORDER BY type, id");
  return (<><PageHead kicker="Administración" title="Retos de la ruleta">Crea, edita o desactiva retos. El servidor valida el formato y es el único que corrige.</PageHead><ChallengeAdmin rows={rows as any} /></>);
}
