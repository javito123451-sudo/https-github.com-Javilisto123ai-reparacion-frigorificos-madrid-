import { getUser } from "@/lib/session";
import { PageHead } from "@/components/PageHead";
import { ProfileForm } from "@/components/ProfileForm";
export const metadata = { title: "Mi perfil" };
export default async function Page() {
  const u = (await getUser())!;
  return (<><PageHead kicker="Mi perfil" title="Tu perfil" /><ProfileForm name={u.name} email={u.email} role={u.role} /></>);
}
