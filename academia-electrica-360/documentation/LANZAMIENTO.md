# Guía de lanzamiento: de la demo a vender en Hotmart

Estado honesto: la plataforma funciona, pero **no está lista para cobrar** hasta cerrar los bloques A y B. Marca cada casilla solo cuando esté hecho de verdad.

## A. Bloquea la venta
- [ ] **Alcance del producto decidido.** Opciones: (1) vender solo el Módulo 1 (4 lecciones) como producto de entrada, descrito tal cual; (2) producir más módulos antes de vender; (3) preventa con fechas reales. La página de venta debe prometer solo lo que existe hoy.
- [ ] **Vídeo grabado** (hoy es diapositivas con voz del navegador). Se sube desde Admin → Lecciones.
- [ ] **Revisión técnica** de todo el contenido por una persona cualificada y **contraste de referencias normativas con el BOE** (ver `notebooklm/00_Biblioteca_Tecnica/FUENTES.md`: todas figuran como PENDIENTE).
- [ ] **Textos legales revisados por un asesor** (`/aviso-legal`, `/privacidad`, `/condiciones`, `/cookies`). Hoy son borradores con campos `[PENDIENTE]`. Rellena `LEGAL_OWNER_NAME`, `LEGAL_TAX_ID`, `LEGAL_ADDRESS`, `CONTACT_EMAIL` y, **solo cuando el asesor los apruebe**, `LEGAL_REVIEWED=true`. Puntos a decidir con él: desistimiento de 14 días en contenido digital, política de reembolso, IVA/facturación con Hotmart, encargados del tratamiento y plazos de conservación.
- [ ] **Cuenta de productor en Hotmart y producto creado** (lo haces tú: requiere tu identidad y datos fiscales/bancarios).

## B. Antes de que entren clientes
- [ ] **Correo transaccional** (recuperación de contraseña):
  1. Verifica un dominio propio en Resend (registros SPF/DKIM en tu DNS).
  2. Define `RESEND_API_KEY` y `EMAIL_FROM` (p. ej. `Academia Eléctrica 360 <no-responder@tu-dominio.com>`) en el entorno de producción.
  3. Prueba pidiendo un enlace en `/recuperar` con tu correo. **Sin estas variables no se envía nada** (el sistema lo registra en auditoría como `auth.reset_not_sent`).
- [ ] **Infraestructura de producción**: base de datos de pago con copias de seguridad (la gratuita de Render caduca el 20/01/2027 y no es para producción), dominio propio con HTTPS (`APP_URL` con `https://`), almacenamiento persistente o alojamiento de vídeo (el disco del servicio gratuito es efímero), `AUTO_ENROLL_DEMO=false`, `SEED_DEMO_ACCOUNTS=false`, plan de pago sin hibernación.
- [ ] **Hotmart ↔ plataforma** (ver abajo) y **compra real de bajo importe + reembolso** verificados.
- [ ] **Soporte**: buzón `CONTACT_EMAIL` atendido y FAQ.

## Configurar Hotmart paso a paso
1. Crea el producto en Hotmart (precio, descripción honesta, política de garantía que decida el asesor).
2. En el producto, copia su **ID** → variable `HOTMART_PRODUCT_ID` (o `courses.hotmart_product_id`).
3. Hotmart → Herramientas → Webhook: URL `https://TU-DOMINIO/api/hotmart`; copia el **hottok** → `HOTMART_HOTTOK`. Eventos: compra aprobada, compra retrasada, reembolso, cancelación y contracargo.
4. Define `HOTMART_MODE=live` y `HOTMART_CHECKOUT_URL` (enlace de compra).
5. Envía el evento de prueba de Hotmart y revisa **Admin → Hotmart → Eventos recibidos**.
6. Compra tú mismo con otro correo (importe mínimo), regístrate con ese correo y comprueba que el curso aparece. Pide el reembolso y comprueba que el acceso se retira.
7. Si el formato real del webhook difiere del implementado (`lib/hotmart/`), hay que ajustar el adaptador: el formato se implementó según documentación pública y **no está verificado contra Hotmart real**.

## Flujo de acceso del comprador
Hotmart cobra → la plataforma recibe el webhook y registra la compra → el comprador crea su cuenta con **el mismo correo** → al registrarse se activa el acceso (también si compró antes de registrarse). Página para el comprador: `/acceso` (úsala como «página de agradecimiento» en Hotmart).

### Texto para el correo de bienvenida / página de gracias de Hotmart
> ¡Gracias por tu compra! Para entrar al campus: 1) crea tu cuenta en TU-DOMINIO/registro usando **el mismo correo que usaste en la compra**; 2) inicia sesión. Si algo falla escríbenos a CONTACT_EMAIL con tu correo de compra y número de pedido. Recuerda: es formación teórica, sin valor de título oficial ni habilitación profesional.

## Texto de venta: qué decir y qué no
- Sí: «formación teórica online», «certificado privado de finalización», cuántas lecciones hay **hoy**, qué incluye exactamente (clases, apuntes PDF, presentación, actividad, examen, laboratorio virtual).
- No: «acreditado», «oficial», «homologado», «habilita para trabajar/instalar», «certificado oficial», garantías de empleo, ni lecciones que aún no existen como si estuvieran.

## Recuperación de contraseña (resumen técnico)
`/recuperar` → token aleatorio de 256 bits (en BD solo su SHA-256), caduca a los 60 min, un solo uso, máx. 3 solicitudes/hora/cuenta, respuesta idéntica exista o no la cuenta, al cambiar se cierran todas las sesiones y se limpia el bloqueo de login. Código: `lib/password-reset.ts`, `lib/email.ts`.
