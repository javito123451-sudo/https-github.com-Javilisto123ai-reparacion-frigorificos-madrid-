import Link from "next/link";
import { Logo } from "@/components/ui";
import { site } from "@/lib/site";
export const metadata = { title: "Cómo acceder tras la compra" };
export default function Acceso() {
  const s = site();
  return (
    <main id="contenido" className="mx-auto max-w-2xl p-6">
      <Link href="/"><Logo height={38} /></Link>
      <h1 className="mt-8 text-3xl font-extrabold text-navy">Ya has comprado: así entras al campus</h1>
      <p className="mt-2 text-slate">Es un proceso de dos pasos y tarda un minuto.</p>
      <ol className="mt-6 space-y-4">
        <li className="card"><span className="chip">Paso 1</span><h2 className="mt-2 text-lg font-bold text-navy">Crea tu cuenta con el mismo correo de la compra</h2><p className="mt-1 text-sm text-slate">Usa <strong>exactamente el correo que escribiste en Hotmart</strong>. Es lo que nos permite reconocer tu compra y activar tu acceso.</p><Link className="btn-gold mt-3" href="/registro">Crear mi cuenta</Link></li>
        <li className="card"><span className="chip">Paso 2</span><h2 className="mt-2 text-lg font-bold text-navy">Entra al campus</h2><p className="mt-1 text-sm text-slate">Al registrarte se activa el curso automáticamente si tu pago ya está confirmado. Si ya tenías cuenta, solo tienes que <Link className="underline" href="/login">iniciar sesión</Link>.</p></li>
      </ol>
      <div className="mt-8 rounded-xl bg-slate-50 p-4 text-sm">
        <h2 className="font-bold text-navy">¿Algo no funciona?</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-slate">
          <li><strong>No veo el curso:</strong> comprueba que te registraste con el mismo correo de la compra. Algunos pagos tardan unos minutos en confirmarse.</li>
          <li><strong>Olvidé mi contraseña:</strong> <Link className="underline" href="/recuperar">recupérala aquí</Link>.</li>
          <li><strong>Sigue sin funcionar:</strong> escríbenos a {s.email} indicando el correo de compra y el número de pedido.</li>
        </ul>
      </div>
    </main>
  );
}
