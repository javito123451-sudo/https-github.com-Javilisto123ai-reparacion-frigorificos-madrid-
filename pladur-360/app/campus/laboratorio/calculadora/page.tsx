import LabTabs from "@/components/LabTabs";
import CalculadoraLab from "@/components/lab/CalculadoraLab";
import { requirePageUser } from "@/lib/auth";
import { query } from "@/lib/db";
export const metadata = { title: "Calculadora de materiales" };
export const dynamic = "force-dynamic";
export default async function Page() {
  await requirePageUser();
  const sheets = await query<any>("SELECT id,slug,name,verified,source_doc,params FROM system_sheets WHERE kind='tabique' ORDER BY id");
  return (<div className="mx-auto max-w-6xl"><h1 className="mb-1 text-3xl font-extrabold">Laboratorio virtual</h1><LabTabs active="calculadora" /><CalculadoraLab sheets={sheets} /></div>);
}
