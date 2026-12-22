import { notFound, redirect } from "next/navigation";
import { getUser } from "@/lib/session";
import { q1 } from "@/lib/db";
import { Isotipo } from "@/components/Logo";
import { PrintButton } from "@/components/PrintButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "Certificado privado", robots: { index: false, follow: false } };
export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const u = await getUser();
  if (!u) redirect("/entrar");
  const c = await q1("SELECT c.*, u.name, co.title FROM certificates c JOIN users u ON u.id=c.user_id JOIN courses co ON co.id=c.course_id WHERE c.code=$1", [code]);
  if (!c || (c.user_id !== u.id && u.role === "student")) notFound(); // privado: solo su titular o el profesorado
  return (
    <main id="main" className="mx-auto max-w-4xl p-4">
      <div className="mb-4 flex justify-between print:hidden"><a className="btn btn-sm" href="/campus/certificados">← Volver</a><PrintButton /></div>
      <div className="vf relative border border-line bg-panel p-8 text-center sm:p-14" style={{ background: "#0C1626" }} data-testid="certificate">
        <div className="mx-auto w-fit"><Isotipo size={72} /></div>
        <p className="mt-3 font-display text-sm tracking-[0.3em] text-cyan">ACADEMIA VÍDEO IA 360</p>
        <h1 className="mt-6 text-3xl font-bold sm:text-5xl">Certificado de aprovechamiento</h1>
        <p className="mt-8 text-ink2">Se certifica que</p>
        <p className="mt-2 font-display text-3xl text-cyan sm:text-4xl">{c.name}</p>
        <p className="mt-6 text-ink2">ha completado las lecciones, actividades, el reto de laboratorio y el examen (nota máxima {Number(c.best_score).toLocaleString("es-ES", { minimumFractionDigits: 1 })}/10) de</p>
        <p className="mt-2 text-2xl font-semibold">{c.title}</p>
        <p className="mt-4 text-sm text-ink2">Contenido cursado: {(c.lessons as string[]).join(" · ")}</p>
        <p className="mt-8 text-sm">Emitido el {new Date(c.issued_at).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })} · Código <b className="font-mono">{c.code}</b></p>
        <p className="mx-auto mt-8 max-w-xl border border-coral/50 p-3 text-sm text-coral" data-testid="cert-disclaimer">Certificado privado de la academia, sin validez oficial ni reconocimiento académico o profesional.</p>
      </div>
    </main>
  );
}
