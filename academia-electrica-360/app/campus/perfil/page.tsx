import { requireUser } from "@/lib/auth";
import { ProfileForms } from "@/components/ProfileForms";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "Mi perfil" };
export default async function Perfil() {
  const user = await requireUser();
  return (<div><PageHeader title="Mi perfil" subtitle="Tu avatar, nombre, nivel de conocimientos y seguridad de la cuenta." /><ProfileForms user={{ name: user.name, email: user.email, level: user.level, avatar: user.avatar, role: user.role }} /></div>);
}
