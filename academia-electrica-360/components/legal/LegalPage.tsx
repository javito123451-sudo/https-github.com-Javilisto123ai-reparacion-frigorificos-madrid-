import Link from "next/link";
import { Logo } from "@/components/ui";
import { site, pendingFields } from "@/lib/site";

export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  const s = site(), pend = pendingFields();
  return (
    <main id="contenido" className="mx-auto max-w-3xl p-6">
      <Link href="/"><Logo height={38} /></Link>
      <h1 className="mt-8 text-3xl font-extrabold text-navy">{title}</h1>
      {!s.reviewed && <div role="note" className="mt-4 rounded-xl border border-gold bg-gold-100 p-4 text-sm text-navy"><strong>Borrador pendiente de revisión legal.</strong> Este texto aún no ha sido revisado por un profesional del derecho.{pend > 0 && <> Faltan {pend} dato(s) del titular por completar (marcados como «PENDIENTE»).</>}</div>}
      <div className="prose-ae">{children}</div>
      <nav className="mt-10 flex flex-wrap gap-4 border-t border-line pt-4 text-sm" aria-label="Textos legales">
        <Link className="underline" href="/aviso-legal">Aviso legal</Link><Link className="underline" href="/privacidad">Privacidad</Link>
        <Link className="underline" href="/condiciones">Condiciones y desistimiento</Link><Link className="underline" href="/cookies">Cookies</Link>
      </nav>
    </main>
  );
}
