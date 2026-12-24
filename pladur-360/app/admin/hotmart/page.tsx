import { query } from "@/lib/db";
import { requirePageUser } from "@/lib/auth";
import HotmartAdmin from "@/components/admin/HotmartAdmin";
export const metadata = { title: "Hotmart" };
export const dynamic = "force-dynamic";
export default async function Hotmart() {
  await requirePageUser(["administrador"]);
  const events = await query<any>("SELECT id,event_id,event_type,buyer_email,outcome,test,received_at FROM hotmart_events ORDER BY id DESC LIMIT 50");
  const cfg = { webhook: !!process.env.HOTMART_HOTTOK, product: !!process.env.HOTMART_PRODUCT_ID, test: process.env.HOTMART_TEST_MODE === "true", mode: process.env.ENROLLMENT_MODE ?? "open" };
  return (<div className="mx-auto max-w-5xl space-y-4"><h1 className="text-3xl font-extrabold">Hotmart</h1><HotmartAdmin events={events} cfg={cfg} /></div>);
}
