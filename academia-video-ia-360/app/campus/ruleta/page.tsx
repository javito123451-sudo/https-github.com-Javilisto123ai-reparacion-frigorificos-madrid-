import { getUser } from "@/lib/session";
import { state } from "@/lib/roulette";
import { PageHead } from "@/components/PageHead";
import { Roulette } from "@/components/Roulette";

export const metadata = { title: "Ruleta de retos" };
export const dynamic = "force-dynamic";
export default async function Page() {
  const u = (await getUser())!;
  const s = await state(u.id);
  return (<><PageHead kicker="Juego" title="Ruleta de retos">Gira, supera el reto y sube de rango. Es voluntaria y gratis: no hace falta para el certificado.</PageHead><Roulette initial={s as any} /></>);
}
