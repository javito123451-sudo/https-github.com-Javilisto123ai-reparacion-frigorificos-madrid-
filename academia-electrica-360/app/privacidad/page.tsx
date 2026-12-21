import Link from "next/link";
import { Logo } from "@/components/ui";
export const metadata = { title: "Privacidad y condiciones" };
export default function Privacidad() {
  return (
    <main id="contenido" className="mx-auto max-w-3xl p-6">
      <Link href="/"><Logo height={38} /></Link>
      <h1 className="mt-8 text-3xl font-extrabold text-navy">Privacidad y condiciones</h1>
      <div className="prose-ae">
        <blockquote>Borrador del MVP: debe ser revisado por un asesor legal (RGPD y LSSI) antes de la apertura comercial.</blockquote>
        <h2>Datos que tratamos</h2>
        <p>Nombre, correo electrónico, nivel declarado, progreso de aprendizaje, resultados de evaluaciones y registros de seguridad. No almacenamos datos de tarjetas bancarias: los pagos los gestiona la plataforma de venta (Hotmart).</p>
        <h2>Finalidad</h2>
        <p>Prestar el servicio formativo, calcular tu progreso, emitir certificados privados de finalización y proteger la cuenta.</p>
        <h2>Alcance de la formación</h2>
        <p>Academia Eléctrica 360 ofrece formación <strong>teórica y educativa</strong>. No es un centro acreditado ni homologado, sus certificados no son títulos oficiales y la formación no habilita para ejercer ni para trabajar en instalaciones eléctricas. Los simuladores son exclusivamente virtuales.</p>
        <h2>Tus derechos</h2>
        <p>Puedes solicitar acceso, rectificación o supresión de tus datos contactando con el responsable del tratamiento (por definir antes del lanzamiento).</p>
      </div>
    </main>
  );
}
