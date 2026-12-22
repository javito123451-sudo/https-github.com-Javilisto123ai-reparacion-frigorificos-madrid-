import { getUser } from "@/lib/session";
import { q1 } from "@/lib/db";
import { PageHead } from "@/components/PageHead";
import { LabTabs } from "@/components/LabTabs";

export const metadata = { title: "Laboratorio virtual" };
export const dynamic = "force-dynamic";
export default async function Page() {
  const u = (await getUser())!;
  const done = !!(await q1("SELECT 1 FROM lab_results WHERE user_id=$1 AND kind='builder_complete' LIMIT 1", [u.id]));
  return (
    <>
      <PageHead kicker="Laboratorio virtual" title="Laboratorio de prompts">Cuatro simuladores para practicar el método. <b className="text-ink">Reto del laboratorio:</b> construye un prompt con los ocho campos del Constructor (siete elementos) y regístralo.</PageHead>
      <LabTabs builderDone={done} />
    </>
  );
}
