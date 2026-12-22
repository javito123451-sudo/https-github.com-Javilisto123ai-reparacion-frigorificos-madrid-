import LabTabs from "@/components/LabTabs";
import MontajeLab from "@/components/lab/MontajeLab";
import { requirePageUser } from "@/lib/auth";
import { query } from "@/lib/db";
export const metadata = { title: "Montaje de tabique" };
export const dynamic = "force-dynamic";
export default async function Page() {
  await requirePageUser();
  const sheets = await query<any>("SELECT id,slug,name,verified,source_doc,params FROM system_sheets WHERE kind='tabique' ORDER BY id");
  return (<div className="mx-auto max-w-6xl"><h1 className="mb-1 text-3xl font-extrabold">Laboratorio virtual</h1><LabTabs active="montaje" /><MontajeLab sheets={sheets} /></div>);
}
