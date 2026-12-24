import LabTabs from "@/components/LabTabs";
import TechosLab from "@/components/lab/TechosLab";
import { requirePageUser } from "@/lib/auth";
export const metadata = { title: "Techos" };
export default async function Page() {
  await requirePageUser();
  return (<div className="mx-auto max-w-6xl"><h1 className="mb-1 text-3xl font-extrabold">Laboratorio virtual</h1><LabTabs active="techos" /><TechosLab /></div>);
}
