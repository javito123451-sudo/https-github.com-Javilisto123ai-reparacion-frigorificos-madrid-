import { requirePageUser } from "@/lib/auth";
import ProfileForm from "@/components/ProfileForm";
export const metadata = { title: "Perfil" };
export default async function Perfil() {
  const user = await requirePageUser();
  return (<div className="mx-auto max-w-xl space-y-4"><h1 className="text-3xl font-extrabold">Perfil</h1><p className="text-sm text-slate-600">{user.email} · rol: <b>{user.role}</b></p><ProfileForm name={user.name} /></div>);
}
