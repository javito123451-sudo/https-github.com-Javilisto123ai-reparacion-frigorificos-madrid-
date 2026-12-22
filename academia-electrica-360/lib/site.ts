/** Datos del titular. Se configuran por variables de entorno; si faltan, los textos legales muestran un marcador visible. */
const v = (k: string, label: string) => process.env[k]?.trim() || `[PENDIENTE: ${label}]`;
export const site = () => ({
  name: "Academia Eléctrica 360",
  owner: v("LEGAL_OWNER_NAME", "nombre o razón social del titular"),
  taxId: v("LEGAL_TAX_ID", "NIF/CIF"),
  address: v("LEGAL_ADDRESS", "domicilio"),
  email: v("CONTACT_EMAIL", "correo de contacto"),
  url: process.env.APP_URL || "",
  /** Solo cuando un asesor legal haya revisado los textos se pone LEGAL_REVIEWED=true */
  reviewed: process.env.LEGAL_REVIEWED === "true",
  hotmartUrl: process.env.HOTMART_CHECKOUT_URL?.trim() || "",
  price: process.env.COURSE_PRICE_LABEL?.trim() || "",
});
export const pendingFields = () => Object.values(site()).filter((x) => typeof x === "string" && x.startsWith("[PENDIENTE")).length;
