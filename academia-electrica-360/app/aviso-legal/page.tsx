import { LegalPage } from "@/components/legal/LegalPage";
import { site } from "@/lib/site";
export const metadata = { title: "Aviso legal" };
export default function AvisoLegal() {
  const s = site();
  return (
    <LegalPage title="Aviso legal">
      <h2>Titular del sitio</h2>
      <p>Titular: <strong>{s.owner}</strong> · NIF/CIF: {s.taxId} · Domicilio: {s.address} · Contacto: {s.email}. Datos de inscripción registral, si procede: [PENDIENTE].</p>
      <h2>Objeto</h2>
      <p>{s.name} es una plataforma de formación online de carácter <strong>teórico y educativo</strong> sobre electricidad.</p>
      <h2>Alcance de la formación</h2>
      <p>{s.name} <strong>no es un centro de formación acreditado ni homologado</strong>. Los certificados que emite son <strong>privados, de finalización</strong>, sin valor de título oficial ni de cualificación profesional, y la formación <strong>no habilita para ejercer</strong> ni para intervenir en instalaciones eléctricas. Las instalaciones eléctricas deben ser realizadas por profesionales habilitados conforme a la normativa vigente.</p>
      <p>Los simuladores son virtuales y educativos; no sustituyen prácticas supervisadas. El contenido no constituye asesoramiento técnico ni legal para casos concretos. Las referencias normativas deben contrastarse con el texto oficial vigente.</p>
      <h2>Propiedad intelectual</h2>
      <p>Los contenidos (textos, ilustraciones, presentaciones, manuales, simuladores) pertenecen al titular. El acceso es personal e intransferible; queda prohibida su reproducción, redistribución o reventa sin autorización.</p>
      <h2>Responsabilidad</h2>
      <p>El titular no responde del uso que se haga de los contenidos para intervenir en instalaciones reales. El servicio puede interrumpirse por mantenimiento o causas técnicas.</p>
      <h2>Legislación y jurisdicción</h2>
      <p>Este sitio se rige por la legislación española. [PENDIENTE: el asesor legal debe confirmar las referencias normativas aplicables (LSSI-CE, normativa de consumidores).]</p>
    </LegalPage>
  );
}
