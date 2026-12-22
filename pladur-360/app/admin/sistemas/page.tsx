import { query } from "@/lib/db";
import { requirePageUser } from "@/lib/auth";
import SheetsAdmin from "@/components/admin/SheetsAdmin";
export const metadata = { title: "Fichas de sistema" };
export default async function Sistemas() {
  const user = await requirePageUser(["administrador", "profesor"]);
  const sheets = await query<any>("SELECT id,slug,name,verified,source_doc,params FROM system_sheets ORDER BY id");
  return (<div className="mx-auto max-w-5xl space-y-4"><h1 className="text-3xl font-extrabold">Fichas de sistema</h1>
    <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Cada ficha debe reflejar la documentación técnica de un sistema concreto de un fabricante. Una ficha solo puede marcarse como <b>verificada</b> por un administrador y con su documentación de origen indicada. Un campo vacío significa «no documentado»: la calculadora no lo inventará.</p>
    <SheetsAdmin sheets={sheets} isAdmin={user.role === "administrador"} /></div>);
}
