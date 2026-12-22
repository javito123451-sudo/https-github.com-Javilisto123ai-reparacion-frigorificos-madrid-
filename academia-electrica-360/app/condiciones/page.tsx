import { LegalPage } from "@/components/legal/LegalPage";
import { site } from "@/lib/site";
export const metadata = { title: "Condiciones, desistimiento y reembolsos" };
export default function Condiciones() {
  const s = site();
  return (
    <LegalPage title="Condiciones de contratación, desistimiento y reembolsos">
      <h2>Qué compras</h2>
      <p>El acceso individual al campus de {s.name} y al curso descrito en la página de venta, <strong>en el estado de producción que figure en ella</strong>. Los módulos y lecciones marcados como «pendientes de producción» no están incluidos hasta su publicación, salvo que la página de venta indique expresamente lo contrario. [PENDIENTE: definir y redactar con exactitud qué incluye el producto, la duración del acceso y si se incluyen futuras actualizaciones.]</p>
      <h2>Compra y pago</h2>
      <p>La compra y el cobro los gestiona <strong>Hotmart</strong> bajo sus propias condiciones. Esta plataforma no recibe datos de tarjeta. El acceso se activa cuando Hotmart confirma el pago y te registras en el campus con <strong>el mismo correo electrónico</strong> que usaste en la compra (ver <a href="/acceso">cómo acceder tras comprar</a>).</p>
      <h2>Derecho de desistimiento</h2>
      <p>[PENDIENTE — decisión y redacción del asesor legal.] En los contratos de contenido digital con consumidores, el derecho de desistimiento de 14 días puede perderse si el consumidor consiente expresamente el inicio de la ejecución y reconoce que pierde ese derecho; en la práctica, muchas plataformas ofrecen además una garantía comercial. Hay que decidir qué política se ofrece y cómo se recoge el consentimiento en el momento de la compra, de acuerdo con las condiciones de Hotmart.</p>
      <h2>Reembolsos</h2>
      <p>Las solicitudes de reembolso se tramitan según la política de Hotmart y la que se indique en la página de venta. Si se reembolsa una compra, <strong>el acceso al campus se retira automáticamente</strong>; tu cuenta y tus apuntes se conservan, pero dejas de acceder al curso. [PENDIENTE: plazo y procedimiento definitivos.]</p>
      <h2>Uso permitido</h2>
      <p>El acceso es personal. Está prohibido compartir credenciales, descargar para redistribuir o revender los contenidos.</p>
      <h2>Certificados</h2>
      <p>Los certificados son privados, de finalización, y no tienen valor de título oficial ni habilitan para ejercer. Para obtener el certificado de un curso deben completarse todas sus lecciones y superar su examen final, cuando esté disponible.</p>
      <h2>Seguridad</h2>
      <p>La formación es teórica. Nunca manipules instalaciones eléctricas reales sin la cualificación y autorización exigidas por la normativa.</p>
      <h2>Contacto</h2>
      <p>{s.email}</p>
    </LegalPage>
  );
}
