import { LegalPage } from "@/components/legal/LegalPage";
import { site } from "@/lib/site";
export const metadata = { title: "Política de privacidad" };
export default function Privacidad() {
  const s = site();
  return (
    <LegalPage title="Política de privacidad">
      <h2>Responsable del tratamiento</h2>
      <p>{s.owner} · NIF/CIF {s.taxId} · {s.address} · {s.email}</p>
      <h2>Datos que tratamos</h2>
      <ul>
        <li><strong>Cuenta:</strong> nombre, correo electrónico, contraseña (almacenada solo como hash), nivel declarado y avatar.</li>
        <li><strong>Aprendizaje:</strong> progreso, tiempo de visualización de clases, resultados de actividades y exámenes, apuntes personales, puntos y certificados.</li>
        <li><strong>Compra:</strong> si compras a través de Hotmart recibimos de esa plataforma tu correo, nombre, identificador de transacción y estado del pago. <strong>No recibimos ni almacenamos datos de tarjeta.</strong></li>
        <li><strong>Seguridad:</strong> registros de inicio de sesión y acciones administrativas (auditoría), y dirección IP en los intentos de acceso.</li>
      </ul>
      <h2>Finalidades y base jurídica</h2>
      <ul>
        <li>Prestar el servicio contratado y gestionar tu cuenta (ejecución del contrato).</li>
        <li>Conceder o retirar el acceso según el estado de tu compra (ejecución del contrato).</li>
        <li>Seguridad de la cuenta y prevención de abusos (interés legítimo).</li>
        <li>Enviarte correos transaccionales como la recuperación de contraseña (ejecución del contrato). <strong>No enviamos comunicaciones comerciales sin tu consentimiento.</strong></li>
      </ul>
      <h2>Destinatarios y encargados</h2>
      <p>Hotmart (plataforma de venta y pago), proveedor de alojamiento y base de datos, y proveedor de envío de correo electrónico. [PENDIENTE: indicar los proveedores reales, su ubicación y las garantías de transferencias internacionales si las hubiera, y firmar los contratos de encargado del tratamiento.]</p>
      <h2>Conservación</h2>
      <p>Mientras mantengas tu cuenta y, después, durante los plazos legales aplicables. [PENDIENTE: fijar plazos concretos.]</p>
      <h2>Tus derechos</h2>
      <p>Puedes ejercer acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a {s.email}. Si consideras que no hemos tratado tus datos correctamente, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).</p>
      <h2>Menores</h2>
      <p>El servicio está dirigido a mayores de edad. [PENDIENTE: confirmar edad mínima aplicable.]</p>
    </LegalPage>
  );
}
