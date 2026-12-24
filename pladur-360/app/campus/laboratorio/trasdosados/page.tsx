import LabTabs from "@/components/LabTabs";
import TrasdosadosLab from "@/components/lab/TrasdosadosLab";
import { requirePageUser } from "@/lib/auth";
export const metadata = { title: "Trasdosados" };
export default async function Page() {
  await requirePageUser();
  return (<div className="mx-auto max-w-6xl"><h1 className="mb-1 text-3xl font-extrabold">Laboratorio virtual</h1><LabTabs active="trasdosados" /><TrasdosadosLab /></div>);
}
