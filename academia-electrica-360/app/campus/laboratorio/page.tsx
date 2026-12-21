import { requireUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { PageHeader, Notice } from "@/components/ui";
import { LabTabs } from "@/components/lab/LabTabs";

export const metadata = { title: "Laboratorio virtual" };

export default async function Laboratorio() {
  const user = await requireUser();
  const done = (await q<{ challenge: string }>("SELECT challenge FROM lab_challenges WHERE user_id=$1", [user.id])).map((r) => r.challenge);
  return (
    <div className="space-y-5">
      <PageHeader title="Laboratorio virtual" subtitle="Experimenta sin riesgo: cuatro simuladores con cálculos físicos validados y retos que se comprueban en el servidor." />
      <Notice tone="warn" title="Solo educativo y virtual">Los simuladores no son instrucciones para manipular instalaciones reales, no enseñan a trabajar con circuitos energizados ni sustituyen prácticas supervisadas por profesionales.</Notice>
      <LabTabs completed={done} />
    </div>
  );
}
