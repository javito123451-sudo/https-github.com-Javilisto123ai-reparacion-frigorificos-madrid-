import { LegalPage } from "@/components/legal/LegalPage";
export const metadata = { title: "Política de cookies" };
export default function Cookies() {
  return (
    <LegalPage title="Política de cookies">
      <p>Esta plataforma utiliza únicamente <strong>una cookie técnica de sesión</strong> (<code>ae360_session</code>), necesaria para mantener tu sesión iniciada. Es una cookie propia, <code>httpOnly</code>, que caduca a los pocos días o al cerrar sesión. No usamos cookies de analítica, publicidad ni seguimiento de terceros.</p>
      <p>Al ser estrictamente necesaria para prestar el servicio solicitado, no requiere consentimiento previo. [PENDIENTE: si en el futuro se añade analítica, publicidad o píxeles (por ejemplo de Hotmart o redes sociales en la página de venta), habrá que incorporar un banner de consentimiento y actualizar este texto.]</p>
      <p>La página de pago de Hotmart es un sitio distinto, con su propia política de cookies.</p>
    </LegalPage>
  );
}
